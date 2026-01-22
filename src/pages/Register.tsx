import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import api from '@/utils/axios'
import type { UserRole } from '@/types/auth.types'

// ui components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

// minimum password length - should probably be in a config file
const MIN_PWD_LEN = 6

// minimum username length
const MIN_UNAME_LEN = 3

// helper to validate password length
function isPwdLongEnough(password: string): boolean {
    const len = password.length
    if (len >= MIN_PWD_LEN) {
        return true
    }
    return false
}

// helper to validate username length  
function isUnameLongEnough(username: string): boolean {
    const trimmed = username.trim()
    const len = trimmed.length
    if (len >= MIN_UNAME_LEN) {
        return true
    }
    return false
}

function Register() {
    const nav = useNavigate()
    const { isLoggedIn } = useAuth()

    // form fields - TODO: maybe use a form library later?
    const [uname, setUname] = useState('')
    const [pwd, setPwd] = useState('')
    const [pwd2, setPwd2] = useState('')  // confirm password
    const [role, setRole] = useState<UserRole>('waiter')
    const [restId, setRestId] = useState('')

    // state
    const [err, setErr] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    // roles list
    const roles: { value: UserRole; label: string }[] = [
        { value: 'manager', label: 'Manager' },
        { value: 'waiter', label: 'Waiter' },
        { value: 'chef', label: 'Chef' },
        { value: 'cashier', label: 'Cashier' },
    ]

    // redirect if logged in already
    useEffect(() => {
        if (isLoggedIn) {
            nav('/dashboard', { replace: true })
        }
    }, [isLoggedIn, nav])

    // dont render if logged in
    if (isLoggedIn) {
        return null
    }

    return (
        <div className="register-page">
            <Card className="register-card">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Create Account</CardTitle>
                    <CardDescription>
                        Register for the POS system
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* error */}
                        {err && (
                            <div className="error-box">
                                {err}
                            </div>
                        )}

                        {/* username field */}
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                type="text"
                                placeholder="Enter username"
                                value={uname}
                                onChange={(e) => setUname(e.target.value)}
                                disabled={isLoading}
                                autoComplete="username"
                            />
                        </div>

                        {/* pwd */}
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Enter password (min 6 characters)"
                                value={pwd}
                                onChange={(e) => setPwd(e.target.value)}
                                disabled={isLoading}
                                autoComplete="new-password"
                            />
                        </div>

                        {/* confirm pwd */}
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="Confirm your password"
                                value={pwd2}
                                onChange={(e) => setPwd2(e.target.value)}
                                disabled={isLoading}
                                autoComplete="new-password"
                            />
                        </div>

                        {/* role dropdown */}
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <select
                                id="role"
                                value={role}
                                onChange={(e) => setRole(e.target.value as UserRole)}
                                disabled={isLoading}
                                className="form-select"
                            >
                                {roles.map((r) => (
                                    <option key={r.value} value={r.value}>
                                        {r.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* restaurant id */}
                        <div className="space-y-2">
                            <Label htmlFor="restaurantId">Restaurant ID</Label>
                            <Input
                                id="restaurantId"
                                type="number"
                                placeholder="Enter your Restaurant ID"
                                value={restId}
                                onChange={(e) => setRestId(e.target.value)}
                                disabled={isLoading}
                                min="1"
                            />
                        </div>

                        {/* submit */}
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Creating Account...' : 'Register'}
                        </Button>

                        {/* login link */}
                        <p className="text-center text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary hover:underline">
                                Login here
                            </Link>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    )

    // form submit handler - at bottom of component
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setErr('')

        // validate username not empty
        const trimmedUname = uname.trim()
        if (trimmedUname === '') {
            setErr('Please enter a username')
            return
        }

        // validate username length
        const unameOk = isUnameLongEnough(uname)
        if (unameOk === false) {
            setErr('Username must be at least 3 characters')
            return
        }

        // validate password not empty
        if (pwd === '' || pwd === null || pwd === undefined) {
            setErr('Please enter a password')
            return
        }

        // validate password length
        const pwdOk = isPwdLongEnough(pwd)
        if (pwdOk === false) {
            setErr('Password must be at least 6 characters')
            return
        }

        // check if passwords match
        const pwdMatch = pwd === pwd2
        if (pwdMatch === false) {
            setErr('Passwords do not match')
            return
        }

        // validate restaurant id not empty
        if (restId === '' || restId === null) {
            setErr('Please enter a Restaurant ID')
            return
        }

        // parse restaurant id
        const rId = parseInt(restId)
        const isValidNum = !isNaN(rId)
        if (isValidNum === false) {
            setErr('Restaurant ID must be a positive number')
            return
        }
        if (rId < 1) {
            setErr('Restaurant ID must be a positive number')
            return
        }

        setIsLoading(true)

        try {
            const requestData = {
                UserName: trimmedUname,
                Password: pwd,
                UserRole: role,
                RestaurantID: rId
            }

            const resp = await api.post('/users/signup', requestData)
            const data = resp.data

            if (data.error) {
                const errMsg = data.message
                if (errMsg) {
                    setErr(errMsg)
                } else {
                    setErr('Registration failed')
                }
            } else {
                // worked! go to login
                nav('/login', { replace: true })
            }
        } catch (error: unknown) {
            // try to get error message from response
            if (error && typeof error === 'object' && 'response' in error) {
                const axiosErr = error as { response?: { data?: { message?: string } } }
                const errData = axiosErr.response
                if (errData && errData.data && errData.data.message) {
                    setErr(errData.data.message)
                } else {
                    setErr('Registration failed')
                }
            } else {
                setErr('Something went wrong. Please try again.')
            }
        } finally {
            setIsLoading(false)
        }
    }
}

export default Register
