import React from 'react'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { UserRole } from '@/types/auth.types'

// Props for ProtectedRoute
interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: UserRole[]
}

// Component to protect routes
function ProtectedRoute({ children, allowedRoles = [] }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="loading-screen">
        Loading...
      </div>
    )
  }

  // Redirect to login if not logged in
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Check if user has required role
  if (allowedRoles.length > 0) {
    const hasRole = allowedRoles.includes(user.UserRole)

    if (!hasRole) {
      return <Navigate to="/dashboard" replace />
    }
  }

  // Render children if all checks pass
  return <>{children}</>
}

export default ProtectedRoute