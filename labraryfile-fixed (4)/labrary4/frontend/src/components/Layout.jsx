import { useAuth } from '../context/AuthContext'
import Sidebar from './Sidebar'
import FloatingUtility from './FloatingUtility'

export default function Layout({ children, hideFloating = false }) {
  const { user, unreadCount } = useAuth()

  return (
    <div className="min-h-screen bg-transparent">
      {user && <Sidebar />}
      {user && !hideFloating && <FloatingUtility unreadCount={unreadCount} />}
      <main className={user ? 'pr-[80px]' : ''}>{children}</main>
    </div>
  )
}
