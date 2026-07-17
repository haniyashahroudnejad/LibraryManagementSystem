import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import BookCatalog from './pages/BookCatalog'
import BookDetail from './pages/BookDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import MyLoans from './pages/MyLoans'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Recommendations from './pages/Recommendations'
import Favorites from './pages/Favorites'
import AdminOverview from './pages/admin/AdminOverview'
import LibraryManagement from './pages/admin/LibraryManagement'
import ReviewsAdmin from './pages/admin/ReviewsAdmin'
import LoanManagement from './pages/admin/LoanManagement'
import OverdueFines from './pages/admin/OverdueFines'
import ReservationsAdmin from './pages/admin/ReservationsAdmin'
import AnnouncementsAdmin from './pages/admin/AnnouncementsAdmin'
import LibrarySettingsAdmin from './pages/admin/LibrarySettingsAdmin'
import UsersAdmin from './pages/admin/UsersAdmin'
import ReportsAdmin from './pages/admin/ReportsAdmin'
import AdminProfile from './pages/admin/AdminProfile'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<ProtectedRoute><Layout><Home /></Layout></ProtectedRoute>} />
      <Route path="/library" element={<ProtectedRoute><Layout hideFloating><BookCatalog /></Layout></ProtectedRoute>} />
      <Route path="/books/:id" element={<ProtectedRoute><Layout><BookDetail /></Layout></ProtectedRoute>} />
      <Route path="/recommendations" element={<ProtectedRoute><Layout><Recommendations /></Layout></ProtectedRoute>} />
      <Route path="/favorites" element={<ProtectedRoute><Layout><Favorites /></Layout></ProtectedRoute>} />
      <Route path="/my-loans" element={<ProtectedRoute><Layout><MyLoans /></Layout></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Layout><Notifications /></Layout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />

      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout><AdminOverview /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/library" element={<ProtectedRoute adminOnly><AdminLayout><LibraryManagement /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/reviews" element={<ProtectedRoute adminOnly><AdminLayout><ReviewsAdmin /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/loans" element={<ProtectedRoute adminOnly><AdminLayout><LoanManagement /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/overdue" element={<ProtectedRoute adminOnly><AdminLayout><OverdueFines /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/reservations" element={<ProtectedRoute adminOnly><AdminLayout><ReservationsAdmin /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/announcements" element={<ProtectedRoute adminOnly><AdminLayout><AnnouncementsAdmin /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute adminOnly><AdminLayout><LibrarySettingsAdmin /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminLayout><UsersAdmin /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute adminOnly><AdminLayout><ReportsAdmin /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/profile" element={<ProtectedRoute adminOnly><AdminLayout><AdminProfile /></AdminLayout></ProtectedRoute>} />
    </Routes>
  )
}
