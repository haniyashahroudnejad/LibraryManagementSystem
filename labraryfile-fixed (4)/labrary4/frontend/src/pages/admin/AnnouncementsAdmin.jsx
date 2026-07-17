import AnnouncementCenter from '../../components/AnnouncementCenter'

export default function AnnouncementsAdmin() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">مرکز اعلانات</h1>
        <p className="text-sm text-gray-400">ارسال اعلامیه برای همه اعضا یا یک کاربر خاص</p>
      </div>
      <AnnouncementCenter />
    </div>
  )
}
