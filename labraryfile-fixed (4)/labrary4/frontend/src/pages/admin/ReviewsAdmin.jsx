import ReviewManager from '../../components/ReviewManager'

export default function ReviewsAdmin() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">نظرات کاربران</h1>
        <p className="text-sm text-gray-400">یک کتاب را انتخاب کنید تا نظرات و امتیازهای ثبت‌شده برای آن را ببینید و در صورت نیاز نظرات نامناسب را حذف کنید</p>
      </div>
      <ReviewManager />
    </div>
  )
}
