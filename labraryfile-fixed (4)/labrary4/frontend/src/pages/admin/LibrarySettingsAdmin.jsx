import LibrarySettingsForm from '../../components/LibrarySettingsForm'

export default function LibrarySettingsAdmin() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">تنظیمات کتابخانه</h1>
        <p className="text-sm text-gray-400">مدت زمان امانت، جریمه روزانه و محدودیت‌های امانت و رزرو را مدیریت کنید</p>
      </div>
      <LibrarySettingsForm />
    </div>
  )
}
