import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { getTables, deleteTable } from '@/services/tableService'
import type { Table } from '@/types'

// ui stuff
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// helper to format table status display
function formatStatus(status: string): string {
    if (status === 'free') {
        return '✓ Available'
    }
    if (status === 'occupied') {
        return '✗ Occupied'
    }
    return status
}

// helper to check if user can manage (is manager)
function canUserManage(role: string | undefined): boolean {
    if (role === null || role === undefined) {
        return false
    }
    if (role === 'manager') {
        return true
    }
    return false
}

function TableList() {
    const nav = useNavigate()
    const { user } = useAuth()

    // state vars
    const [tbls, setTbls] = useState<Table[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')

    // can this user manage tables?
    const userRole = user?.UserRole
    const canManage = canUserManage(userRole)

    // load on mount
    useEffect(() => {
        let mounted = true

        async function loadData() {
            try {
                setLoading(true)
                const res = await getTables()

                if (!mounted) return

                const hasErr = res.error
                if (hasErr) {
                    const msg = res.message
                    setErr(msg)
                } else {
                    const data = res.data
                    if (data !== null && data !== undefined) {
                        setTbls(data)
                    } else {
                        setTbls([])
                    }
                }
            } catch {
                if (mounted) setErr('Failed to load tables')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        loadData()
        return () => { mounted = false }
    }, [])

    // loading
    if (loading) {
        return <div className="page-loading">Loading tables...</div>
    }

    // error
    if (err) {
        return <div className="page-error">Error: {err}</div>
    }

    return (
        <div className="table-list-page">
            {/* header */}
            <div className="page-header">
                <h1>Tables</h1>
                {canManage && (
                    <Button onClick={() => nav('/tables/new')}>
                        Add Table
                    </Button>
                )}
            </div>

            {/* tables grid */}
            <div className="tables-grid">
                {tbls.length === 0 ? (
                    <p className="no-data">No tables found</p>
                ) : (
                    tbls.map((t) => (
                        <Card
                            key={t.TableID}
                            className={`table-card ${t.TableStatus}`}
                        >
                            <CardHeader>
                                <CardTitle>Table {t.TableNumber}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="table-capacity">
                                    Capacity: {t.TableCapacity} seats
                                </p>
                                <p className={`table-status ${t.TableStatus}`}>
                                    {formatStatus(t.TableStatus)}
                                </p>

                                {/* actions */}
                                {canManage && (
                                    <div className="table-actions">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => nav(`/tables/edit/${t.TableID}`)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDel(t.TableID)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )

    // reload tables - moved to bottom
    async function reloadTables() {
        try {
            const res = await getTables()
            const hasErr = res.error
            if (hasErr === false) {
                const data = res.data
                if (data) {
                    setTbls(data)
                }
            }
        } catch {
            // whatever, just ignore
        }
    }

    // delete handler - also at bottom
    async function handleDel(id: number) {
        const msg = 'Are you sure you want to delete this table?'
        const confirmed = confirm(msg)
        if (confirmed === false) {
            return
        }

        try {
            const res = await deleteTable(id)
            const hasErr = res.error

            if (hasErr) {
                const errMsg = res.message
                alert(errMsg)
            } else {
                reloadTables()
            }
        } catch {
            alert('Failed to delete table')
        }
    }
}

export default TableList
