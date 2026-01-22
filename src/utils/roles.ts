import type { User, UserRole } from '@/types/auth.types'
import { getToken, decodeToken } from '@/services/authService'

// Get current user's role from token
export function getUserRole(): UserRole | null {
  const token = getToken()

  if (!token) return null

  const payload = decodeToken(token)
  return payload?.data?.UserRole || null
}

// Check if user has one of the allowed roles
export function hasRole(allowedRoles: UserRole[]): boolean {
  const role = getUserRole()

  if (!role) return false

  return allowedRoles.includes(role)
}

// Get current user's restaurant ID from token
export function getRestaurantId(): number | null {
  const token = getToken()

  if (!token) return null

  const payload = decodeToken(token)
  return payload?.data?.RestaurantID || null
}

// Check if user is a manager
export function isManager(): boolean {
  return getUserRole() === 'manager'
}

// Check if user is a waiter
export function isWaiter(): boolean {
  return getUserRole() === 'waiter'
}

// Check if user is a chef
export function isChef(): boolean {
  return getUserRole() === 'chef'
}

// Check if user is a cashier
export function isCashier(): boolean {
  return getUserRole() === 'cashier'
}