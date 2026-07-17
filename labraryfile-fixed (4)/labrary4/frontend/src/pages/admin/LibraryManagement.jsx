import BookManager from '../../components/BookManager'

export default function LibraryManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">مدیریت کتابخانه</h1>
        <p className="text-sm text-gray-400">افزودن، ویرایش و حذف کتاب‌ها، تغییر تعداد نسخه‌ها، تصویر جلد و ژانر</p>
      </div>
      <BookManager />
    </div>
  )
}
