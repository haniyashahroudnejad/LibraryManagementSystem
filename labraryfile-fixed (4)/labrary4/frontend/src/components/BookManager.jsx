import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, ImagePlus, Images } from 'lucide-react'
import api from '../api/axios'
import Loader from './Loader'

const emptyForm = { title: '', author: '', genre: '', description: '', published_year: '', total_copies: 1 }

const COVER_GALLERY = Object.entries(
  import.meta.glob('../assets/covers/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' })
).map(([path, url]) => ({ name: path.split('/').pop(), url }))

function CoverGalleryModal({ onSelect, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-5 w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">انتخاب از گالری عکس</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        {COVER_GALLERY.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            هنوز عکسی داخل پوشه src/assets/covers قرار نگرفته. کافیه عکس‌ها رو اونجا کپی کنی تا اینجا نمایش داده بشن.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {COVER_GALLERY.map((img) => (
              <button
                key={img.name}
                type="button"
                onClick={() => onSelect(img)}
                className="rounded-lg overflow-hidden border border-gray-200 hover:border-primary-400 aspect-[3/4]"
              >
                <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function BookManager({ onChange }) {
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [newGenre, setNewGenre] = useState('')
  const [genreError, setGenreError] = useState('')
  const [addingGenre, setAddingGenre] = useState(false)

  const [deleteError, setDeleteError] = useState('')
  const [showGallery, setShowGallery] = useState(false)

  const load = async () => {
    setLoading(true)
    const [b, g] = await Promise.all([api.get('/books/'), api.get('/books/genres/')])
    setBooks(b.data.results || b.data)
    setGenres(g.data.results || g.data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const startEdit = (book) => {
    setEditing(book.id)
    setForm({
      title: book.title, author: book.author, genre: book.genre || '',
      description: book.description, published_year: book.published_year,
      total_copies: book.total_copies,
    })
    setCoverFile(null)
    setCoverPreview(book.cover_image || null)
    setFormError('')
    setShowForm(true)
  }

  const startCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setCoverFile(null)
    setCoverPreview(null)
    setFormError('')
    setShowForm(true)
  }

  const handleGallerySelect = async (img) => {
    try {
      const res = await fetch(img.url)
      const blob = await res.blob()
      const file = new File([blob], img.name, { type: blob.type || 'image/jpeg' })
      setFormError('')
      setCoverFile(file)
      setCoverPreview(img.url)
    } catch {
      setFormError('انتخاب عکس از گالری با خطا مواجه شد.')
    } finally {
      setShowGallery(false)
    }
  }

  const extractError = (err) => {
    const data = err.response?.data
    if (!data) return 'خطایی رخ داد. دوباره تلاش کنید.'
    if (typeof data === 'string') return data
    if (data.detail) return data.detail
    return Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`).join(' | ')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('author', form.author)
      fd.append('description', form.description || '')
      fd.append('published_year', form.published_year)
      fd.append('total_copies', form.total_copies)
      if (form.genre) fd.append('genre', form.genre)
      if (coverFile) fd.append('cover_image', coverFile)

      if (editing) {
        await api.put(`/books/${editing}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      } else {
        await api.post('/books/', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
      setShowForm(false)
      load()
      onChange && onChange()
    } catch (err) {
      setFormError(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('آیا از حذف این کتاب مطمئن هستید؟ این عملیات قابل بازگشت نیست.')) return
    setDeleteError('')
    try {
      await api.delete(`/books/${id}/`)
      load()
      onChange && onChange()
    } catch (err) {
      setDeleteError(extractError(err))
    }
  }

  const handleAddGenre = async () => {
    setGenreError('')
    const name = newGenre.trim()
    if (name.length < 2) {
      setGenreError('نام ژانر باید حداقل ۲ کاراکتر باشد.')
      return
    }
    setAddingGenre(true)
    try {
      const { data } = await api.post('/books/genres/', { name })
      setGenres((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name, 'fa')))
      setForm((f) => ({ ...f, genre: data.id }))
      setNewGenre('')
    } catch (err) {
      setGenreError(extractError(err))
    } finally {
      setAddingGenre(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={startCreate} className="flex items-center gap-1 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> افزودن کتاب جدید
        </button>
      </div>

      {deleteError && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">{deleteError}</div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 grid md:grid-cols-2 gap-3 relative">
          <button type="button" onClick={() => setShowForm(false)} className="absolute left-4 top-4 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>

          <div className="md:col-span-2 flex items-center gap-4">
            <div className="w-24 h-32 rounded-lg bg-primary-50 border border-dashed border-primary-200 flex items-center justify-center overflow-hidden shrink-0">
              {coverPreview ? (
                <img src={coverPreview} alt="جلد کتاب" className="w-full h-full object-cover" />
              ) : (
                <ImagePlus className="w-6 h-6 text-primary-300" />
              )}
            </div>
            <div className="flex flex-wrap gap-2 items-start">
              <button
                type="button"
                onClick={() => setShowGallery(true)}
                className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                <Images className="w-4 h-4" /> انتخاب از گالری
              </button>
            </div>
          </div>

          {showGallery && (
            <div className="md:col-span-2">
              <CoverGalleryModal onSelect={handleGallerySelect} onClose={() => setShowGallery(false)} />
            </div>
          )}

          <input required placeholder="عنوان کتاب" className="border border-gray-200 rounded-xl px-3 py-2 text-gray-800" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input required placeholder="نویسنده" className="border border-gray-200 rounded-xl px-3 py-2 text-gray-800" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />

          <div className="space-y-1.5">
            <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-gray-800" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
              <option value="">بدون ژانر</option>
              {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <div className="flex gap-2">
              <input
                placeholder="افزودن ژانر جدید..."
                className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-sm text-gray-800"
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
              />
              <button type="button" disabled={addingGenre} onClick={handleAddGenre} className="text-xs bg-primary-50 text-primary-700 px-3 rounded-xl font-medium hover:bg-primary-100 disabled:opacity-50">
                افزودن
              </button>
            </div>
            {genreError && <p className="text-xs text-red-500">{genreError}</p>}
          </div>

          <input required type="number" placeholder="سال انتشار" className="border border-gray-200 rounded-xl px-3 py-2 text-gray-800" value={form.published_year} onChange={(e) => setForm({ ...form, published_year: e.target.value })} />
          <input required type="number" min="1" placeholder="تعداد نسخه" className="border border-gray-200 rounded-xl px-3 py-2 text-gray-800" value={form.total_copies} onChange={(e) => setForm({ ...form, total_copies: e.target.value })} />
          <textarea placeholder="توضیحات" className="border border-gray-200 rounded-xl px-3 py-2 md:col-span-2 text-gray-800" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

          {formError && <p className="text-sm text-red-500 md:col-span-2">{formError}</p>}

          <button disabled={saving} className="bg-primary-600 text-white px-5 py-2 rounded-xl font-medium hover:bg-primary-700 md:col-span-2 disabled:opacity-60">
            {saving ? 'در حال ذخیره...' : editing ? 'ذخیره تغییرات' : 'افزودن کتاب'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-right border-b">
              <th className="py-3 px-4">جلد</th>
              <th>عنوان</th>
              <th>نویسنده</th>
              <th>ژانر</th>
              <th>سال</th>
              <th>موجودی</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.id} className="border-b last:border-0">
                <td className="py-2 px-4">
                  <div className="w-9 h-11 rounded bg-primary-50 overflow-hidden flex items-center justify-center text-primary-400">
                    {b.cover_image ? <img src={b.cover_image} alt="" className="w-full h-full object-cover" /> : <ImagePlus className="w-4 h-4" />}
                  </div>
                </td>
                <td className="font-medium text-gray-800">{b.title}</td>
                <td className="text-gray-700">{b.author}</td>
                <td className="text-gray-700">{b.genre_name || '-'}</td>
                <td className="text-gray-700">{b.published_year}</td>
                <td className="text-gray-700">{b.available_copies}</td>
                <td>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => startEdit(b)} className="text-primary-600 hover:text-primary-700"><Pencil className="w-4 h-4" /></button>
                    <button type="button" onClick={() => handleDelete(b.id)} className="text-red-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
