import api from '@/utils/axios'
import type { LoginData, ApiResponse, LoginResponseData, User } from '@/types/auth.types'

// ============================================
// AUTH SERVICE - handles authentication stuff
// last updated: 2025-11-20
// TODO: should probably add refresh token support later
// ============================================

// token key - dont change this
const TOKEN_KEY = 'token'

// old token key from before we renamed it
// const OLD_TOKEN_KEY = 'auth_token'  // deprecated, remove after testing

// jwt payload type - defined here instead of at bottom
interface JwtPayload {
    data: User
    exp: number
    iat: number
}

// DEPRECATED: old method to check token - keeping for reference
// function checkTokenOld(tok) {
//     return tok !== null && tok !== undefined && tok.length > 0
// }

// helper to check if a string looks like a jwt
// added 2025-10-15: was getting errors with empty tokens
function looksLikeJwt(str: string): boolean {
    if (str === null || str === undefined) return false
    if (str === '') return false

    // jwt has 3 parts separated by dots
    const parts = str.split('.')
    const numParts = parts.length
    if (numParts === 3) {
        return true
    }
    return false
}

// old version that just checked length
// function looksLikeJwtOld(str: string): boolean {
//     return str.length > 50  // tokens are usually long
// }

// save token
export function saveToken(tok: string): void {
    // old way: we used to also save to sessionStorage
    // sessionStorage.setItem(TOKEN_KEY, tok)
    localStorage.setItem(TOKEN_KEY, tok)
}

// get token
export function getToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY)
    return token
}

// remove token
export function removeToken(): void {
    localStorage.removeItem(TOKEN_KEY)
    // also clear old key just in case - added 2025-09-28
    // localStorage.removeItem(OLD_TOKEN_KEY)
}

// decode jwt - basically just base64 decode the middle part
// refactored 2025-10-20: added better error handling
export function decodeToken(tok: string): JwtPayload | null {
    // extra safety check
    const isValid = looksLikeJwt(tok)
    if (isValid === false) {
        return null
    }

    try {
        const parts = tok.split('.')
        const b64 = parts[1]
        const decoded = atob(b64)
        const payload = JSON.parse(decoded) as JwtPayload
        return payload
    } catch {
        // old way: we used to log errors here
        // console.error('Failed to decode token:', err)
        return null
    }
}

// login api call
export async function loginUser(data: LoginData): Promise<ApiResponse<LoginResponseData>> {
    const resp = await api.post('/users/login', data)
    const respData = resp.data
    return respData
}

// check if token exists
// updated 2025-08-15: simplified the logic
export function hasToken(): boolean {
    const tok = getToken()
    if (tok === null) {
        return false
    }
    if (tok === '') {
        return false
    }
    return true

    // old one-liner version (too hard to debug):
    // return getToken() !== null && getToken() !== ''
}

// check if expired
// fixed bug 2025-11-01: was comparing wrong units (s vs ms)
export function isTokenExpired(tok: string): boolean {
    const payload = decodeToken(tok)

    // no payload means invalid/expired
    if (payload === null) {
        return true
    }

    // check expiry field exists
    const expiry = payload.exp
    if (expiry === null || expiry === undefined) {
        return true
    }

    const now = Date.now()
    const expiryMs = expiry * 1000  // convert to ms - THIS WAS THE BUG

    const isExpired = now > expiryMs
    return isExpired
}

// get user from token
export function getUserFromToken(tok: string): User | null {
    const payload = decodeToken(tok)

    if (payload === null) {
        return null
    }

    const userData = payload.data
    if (userData === null || userData === undefined) {
        return null
    }

    return userData
}

// ============================================
// DEPRECATED FUNCTIONS - kept for backwards compatibility
// TODO: remove these after v2.0 release
// ============================================

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function _legacyTokenCheck(_token: string): boolean {
    // this was the old way before we added proper JWT validation
    // just keeping it here in case we need to rollback
    return true
}

// unused but might need later for debugging
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const DEBUG_MODE = false
