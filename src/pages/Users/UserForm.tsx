import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getUserById, createUser, updateUser, updatePassword } from '@/services/userService'
import type { UserRole } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface UserFormProps {
    mode: 'create' | 'edit' | 'password'
}

function UserForm({ mode }: UserFormProps) {
    const nav = useNavigate()
    const { id } = useParams()

    // form
    const [uname, setUname] = useState('')
    const [pwd, setPwd] = useState('')
    const [role, setRole] = useState<UserRole>('waiter')

    // ui
    const [loading, setLoading] = useState(false)
    const [err, setErr] = useState('')

    // load user if editing
    useEffect(() => {
        let mounted = true

        async function loadUsr(userId: number) {
            try {
                setLoading(true)
                const res = await getUserById(userId)

                if (!mounted) return

                if (res.error) {
                    setErr(res.message)
                } else {
                    const u = res.data
                    setUname(u.UserName)
                    setRole(u.UserRole)
                }
            } catch {
                if (mounted) {
                    setErr('Failed to load user')
                }
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        if ((mode === 'edit' || mode === 'password') && id) {
            loadUsr(parseInt(id))
        }

        return () => { mounted = false }
    }, [id, mode])

    // submit
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setErr('')

        // validation
        if (mode !== 'password' && !uname.trim()) {
            setErr('Please enter username')
            return
        }

        if ((mode === 'create' || mode === 'password') && !pwd) {
            setErr('Please enter password')
            return
        }

        if ((mode === 'create' || mode === 'password') && pwd.length < 6) {
            setErr('Password must be at least 6 characters')
            return
        }

        setLoading(true)

        try {
            let res

            if (mode === 'create') {
                res = await createUser({
                    UserName: uname.trim(),
                    Password: pwd,
                    UserRole: role
                })
            } else if (mode === 'edit' && id) {
                res = await updateUser(parseInt(id), {
                    UserName: uname.trim(),
                    UserRole: role
                })
            } else if (mode === 'password' && id) {
                res = await updatePassword(parseInt(id), pwd)
            }

            if (res?.error) {
                setErr(res.message)
            } else {
                nav('/users')
            }
        } catch {
            setErr('Failed to save user')
        } finally {
            setLoading(false)
        }
    }

    // title based on mode
    function getTitle(): string {
        switch (mode) {
            case 'create': return 'Add New User'
            case 'edit': return 'Edit User'
            case 'password': return 'Reset Password'
            default: return 'User'
        }
    }

    // desc based on mode
    function getDesc(): string {
        switch (mode) {
            case 'create': return 'Create a new staff account'
            case 'edit': return 'Update user information'
            case 'password': return `Reset password for ${uname}`
            default: return ''
        }
    }

    // roles - including manager now
    const roles: { value: UserRole; label: string }[] = [
        { value: 'manager', label: 'Manager' },
        { value: 'waiter', label: 'Waiter' },
        { value: 'chef', label: 'Chef' },
        { value: 'cashier', label: 'Cashier' },
    ]

    return (
        <div className="user-form-page">
            <Card className="form-card">
                <CardHeader>
                    <CardTitle>{getTitle()}</CardTitle>
                    <CardDescription>{getDesc()}</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* err */}
                        {err && (
                            <div className="error-box">{err}</div>
                        )}

                        {/* username */}
                        {mode !== 'password' && (
                            <div className="space-y-2">
                                <Label htmlFor="userName">Username</Label>
                                <Input
                                    id="userName"
                                    type="text"
                                    placeholder="Enter username"
                                    value={uname}
                                    onChange={(e) => setUname(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        )}

                        {/* pwd */}
                        {(mode === 'create' || mode === 'password') && (
                            <div className="space-y-2">
                                <Label htmlFor="password">
                                    {mode === 'password' ? 'New Password' : 'Password'}
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter password"
                                    value={pwd}
                                    onChange={(e) => setPwd(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        )}

                        {/* role */}
                        {mode !== 'password' && (
                            <div className="space-y-2">
                                <Label htmlFor="role">Role</Label>
                                <select
                                    id="role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value as UserRole)}
                                    disabled={loading}
                                    className="form-select"
                                >
                                    {roles.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* btns */}
                        <div className="form-buttons">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => nav('/users')}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default UserForm
