import { createContext, useState, useContext, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { User, AuthContextType, LoginResult } from '@/types/auth.types'
import {
  loginUser,
  saveToken,
  getToken,
  removeToken,
  isTokenExpired,
  getUserFromToken
} from '@/services/authService'

// ============================================
// AUTH CONTEXT
// provides authentication state across app
// created: 2025-06-10
// major refactor: 2025-10-05 - added proper TypeScript types
// ============================================

// context - undefined by default
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// old context shape before TypeScript migration
// const AuthContext = createContext(null)

// hook for using auth - throws if not wrapped in provider
// added error message 2025-08-20 after debugging session
export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    // old message was not helpful: throw new Error('Auth error')
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return ctx
}

// provider props
interface AuthProviderProps {
  children: ReactNode
}

// main provider component
// rewritten 2025-10-05 with better state management
export function AuthProvider({ children }: AuthProviderProps) {
  const [usr, setUsr] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // old state we don't use anymore
  // const [error, setError] = useState(null)  // removed - errors handled differently now

  // check token on mount
  useEffect(() => {
    checkAuth()
  }, [])

  // check if already logged in
  // simplified 2025-11-10: removed unnecessary async
  function checkAuth() {
    const tok = getToken()

    // no token = not logged in
    if (tok === null) {
      setLoading(false)
      return
    }

    // extra check for empty string - added 2025-09-15 after bug
    if (tok === '') {
      setLoading(false)
      return
    }

    // check if expired
    const expired = isTokenExpired(tok)
    if (expired === true) {
      // old way: just setUser(null)
      // new way: also remove the bad token
      removeToken()
      setUsr(null)
      setLoading(false)
      return
    }

    // get user from token
    const userData = getUserFromToken(tok)
    setUsr(userData)
    setLoading(false)
  }

  // login fn
  // refactored 2025-10-20: better error handling
  async function login(username: string, password: string): Promise<LoginResult> {
    try {
      // build request data
      const requestData = {
        UserName: username,
        Password: password
      }

      const resp = await loginUser(requestData)

      // check for error - old way used if(!resp.success)
      const hasError = resp.error
      if (hasError) {
        const errMsg = resp.message
        return {
          success: false,
          message: errMsg
        }
      }

      // save token to storage
      const tok = resp.data.token
      saveToken(tok)

      // get user data from token
      const userData = getUserFromToken(tok)
      setUsr(userData)

      return { success: true }

    } catch (error: unknown) {
      // try to get msg from response
      // this error handling was added 2025-09-28
      let msg = 'Login failed. Please try again.'

      if (error && typeof error === 'object' && 'response' in error) {
        const axiosErr = error as { response?: { data?: { message?: string } } }
        const respData = axiosErr.response
        if (respData && respData.data && respData.data.message) {
          msg = respData.data.message
        }
      }

      return {
        success: false,
        message: msg
      }
    }
  }

  // logout - just clear everything
  // simple enough that we never changed it
  function logout() {
    removeToken()
    setUsr(null)
  }

  // context value
  // old way built inline in provider, now separate for clarity
  const val: AuthContextType = {
    user: usr,
    loading,
    isLoggedIn: usr !== null,
    login,
    logout
  }

  return (
    <AuthContext.Provider value={val}>
      {children}
    </AuthContext.Provider>
  )
}

// ============================================
// OLD/UNUSED CODE
// keeping here in case we need to rollback
// ============================================

// old version of checkAuth that was async
// function checkAuthOld() {
//     return new Promise((resolve) => {
//         const tok = getToken()
//         if (!tok) {
//             resolve(null)
//             return
//         }
//         const user = getUserFromToken(tok)
//         resolve(user)
//     })
// }

// was planning to add token refresh
// TODO: implement refresh token logic - low priority
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function _refreshToken(): Promise<boolean> {
  // not implemented yet
  return false
}