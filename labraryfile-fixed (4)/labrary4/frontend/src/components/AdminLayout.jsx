import AdminSidebar from './AdminSidebar'

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-transparent">
      <AdminSidebar />
      <main className="pr-[80px] md:pr-[calc(80px+16rem)]">
        <div className="max-w-6xl mx-auto px-4 py-8">{children}</div>
      </main>
    </div>
  )
}
