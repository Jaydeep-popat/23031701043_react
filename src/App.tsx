import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import Layout from '@/components/layout/Layout'

// Auth pages
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'

// Table pages
import TableList from '@/pages/Tables/TableList'
import TableForm from '@/pages/Tables/TableForm'

// Menu pages
import MenuCategories from '@/pages/Menu/MenuCategories'
import MenuItems from '@/pages/Menu/MenuItems'
import CategoryForm from '@/pages/Menu/CategoryForm'
import ItemForm from '@/pages/Menu/ItemForm'

// Order pages
import OrderList from '@/pages/Orders/OrderList'
import OrderDetails from '@/pages/Orders/OrderDetails'
import CreateOrder from '@/pages/Orders/CreateOrder'
import Kitchen from '@/pages/Orders/Kitchen'

// User pages
import UserList from '@/pages/Users/UserList'
import UserForm from '@/pages/Users/UserForm'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ===== Public Routes ===== */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ===== Protected Routes with Layout ===== */}

          {/* Dashboard */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } />

          {/* Tables */}
          <Route path="/tables" element={
            <ProtectedRoute>
              <Layout><TableList /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/tables/new" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><TableForm /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/tables/edit/:id" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><TableForm /></Layout>
            </ProtectedRoute>
          } />

          {/* Menu Categories */}
          <Route path="/menu/categories" element={
            <ProtectedRoute>
              <Layout><MenuCategories /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/menu/categories/new" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><CategoryForm /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/menu/categories/edit/:id" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><CategoryForm /></Layout>
            </ProtectedRoute>
          } />

          {/* Menu Items */}
          <Route path="/menu/items" element={
            <ProtectedRoute>
              <Layout><MenuItems /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/menu/items/new" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><ItemForm /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/menu/items/edit/:id" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><ItemForm /></Layout>
            </ProtectedRoute>
          } />

          {/* Orders */}
          <Route path="/orders" element={
            <ProtectedRoute>
              <Layout><OrderList /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/orders/new" element={
            <ProtectedRoute allowedRoles={['manager', 'waiter']}>
              <Layout><CreateOrder /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/orders/:id" element={
            <ProtectedRoute>
              <Layout><OrderDetails /></Layout>
            </ProtectedRoute>
          } />

          {/* Kitchen */}
          <Route path="/kitchen" element={
            <ProtectedRoute allowedRoles={['manager', 'chef']}>
              <Layout><Kitchen /></Layout>
            </ProtectedRoute>
          } />

          {/* Users - Manager only */}
          <Route path="/users" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><UserList /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/users/new" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><UserForm mode="create" /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/users/edit/:id" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><UserForm mode="edit" /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/users/password/:id" element={
            <ProtectedRoute allowedRoles={['manager']}>
              <Layout><UserForm mode="password" /></Layout>
            </ProtectedRoute>
          } />

          {/* ===== Redirects ===== */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
