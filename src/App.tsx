import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { StoreProvider } from './store'
import { CustomerLayout, PortalLayout } from './components/Layouts'
import Home from './pages/customer/Home'
import { Catalogue, ProductDetail } from './pages/customer/Catalogue'
import Configure from './pages/customer/Configure'
import { Account, Login, Notifications, OrderTrack, Submitted } from './pages/customer/Account'
import Dashboard from './pages/portal/Dashboard'
import { OrderDetail, OrdersList, Queue } from './pages/portal/Orders'
import { AdminAudit, AdminNotifications, AdminPricing, AdminProducts, AdminReports, AdminUsers } from './pages/portal/Admin'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ScrollTop />
        <Routes>
          <Route element={<CustomerLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Catalogue />} />
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="configure/:id" element={<Configure />} />
            <Route path="submitted/:ref" element={<Submitted />} />
            <Route path="login" element={<Login />} />
            <Route path="account" element={<Account />} />
            <Route path="orders/:ref" element={<OrderTrack />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
          <Route path="portal" element={<PortalLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<OrdersList />} />
            <Route path="orders/:ref" element={<OrderDetail />} />
            <Route path="queue" element={<Queue />} />
            <Route path="admin/products" element={<AdminProducts />} />
            <Route path="admin/pricing" element={<AdminPricing />} />
            <Route path="admin/users" element={<AdminUsers />} />
            <Route path="admin/notifications" element={<AdminNotifications />} />
            <Route path="admin/reports" element={<AdminReports />} />
            <Route path="admin/audit" element={<AdminAudit />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
