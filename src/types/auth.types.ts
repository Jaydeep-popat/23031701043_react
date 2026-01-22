// Re-export all types from index.ts to avoid duplication
// Auth-specific types that are not in index.ts

export { type UserRole, type User, type ApiResponse } from './index'

// What we send to login
export interface LoginData {
    UserName: string
    Password: string
}

// What we send to register
export interface RegisterData {
    UserName: string
    Password: string
    UserRole: 'manager' | 'waiter' | 'chef' | 'cashier'
    RestaurantID: number
}

// Login API response data
export interface LoginResponseData {
    token: string
    user: {
        UserID: number
        UserName: string
        UserRole: 'manager' | 'waiter' | 'chef' | 'cashier'
        RestaurantID: number
    }
}

// Result of login attempt
export interface LoginResult {
    success: boolean
    message?: string
}

// Auth context shape
export interface AuthContextType {
    user: {
        UserID: number
        UserName: string
        UserRole: 'manager' | 'waiter' | 'chef' | 'cashier'
        RestaurantID: number
    } | null
    loading: boolean
    isLoggedIn: boolean
    login: (username: string, password: string) => Promise<LoginResult>
    logout: () => void
}
