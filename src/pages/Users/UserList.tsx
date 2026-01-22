import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUsers, deleteUser } from '@/services/userService'
import type { User } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function UserList() {
    const nav = useNavigate()

    // state
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')

    // load on mount
    useEffect(() => {
        let mounted = true

        async function load() {
            try {
                setLoading(true)
                const res = await getUsers()

                if (!mounted) return

                if (res.error) {
                    setErr(res.message)
                } else {
                    setUsers(res.data || [])
                }
            } catch {
                if (mounted) setErr('Failed to load users')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        load()
        return () => { mounted = false }
    }, [])

    // reload
    async function reloadUsers() {
        try {
            const res = await getUsers()
            if (!res.error) {
                setUsers(res.data || [])
            }
        } catch {
            // ignore
        }
    }

    // delete
    async function handleDel(id: number) {
        if (!confirm('Delete this user?')) {
            return
        }

        try {
            const res = await deleteUser(id)

            if (res.error) {
                alert(res.message)
            } else {
                reloadUsers()
            }
        } catch {
            alert('Failed to delete user')
        }
    }

    // role badge color
    function getRoleBadge(role: string): string {
        switch (role) {
            case 'manager': return 'role-manager'
            case 'waiter': return 'role-waiter'
            case 'chef': return 'role-chef'
            case 'cashier': return 'role-cashier'
            default: return ''
        }
    }

    // loading
    if (loading) {
        return <div className="page-loading">Loading users...</div>
    }

    // err
    if (err) {
        return <div className="page-error">Error: {err}</div>
    }

    return (
        <div className="user-list-page">
            {/* header */}
            <div className="page-header">
                <h1>Staff Management</h1>
                <Button onClick={() => nav('/users/new')}>
                    Add User
                </Button>
            </div>

            {/* list */}
            <div className="users-list">
                {users.length === 0 ? (
                    <p className="no-data">No users found</p>
                ) : (
                    users.map((u) => (
                        <Card key={u.UserID} className="user-card">
                            <CardHeader>
                                <div className="user-header">
                                    <CardTitle>{u.UserName}</CardTitle>
                                    <span className={`role-badge ${getRoleBadge(u.UserRole)}`}>
                                        {u.UserRole}
                                    </span>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="user-actions">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => nav(`/users/edit/${u.UserID}`)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => nav(`/users/password/${u.UserID}`)}
                                    >
                                        Reset Password
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDel(u.UserID)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}

export default UserList
