import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { getOrders, deleteOrder } from '@/services/orderService'
import type { Order, OrderStatus } from '@/types'

// ui stuff
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

// status color mapping - could be in a config file
const STATUS_COLORS: Record<string, string> = {
    'pending': 'status-pending',
    'preparing': 'status-preparing',
    'served': 'status-served',
    'paid': 'status-paid'
}

// helper to get status css class
function getStatusClr(status: OrderStatus): string {
    const color = STATUS_COLORS[status]
    if (color) {
        return color
    }
    return ''
}

// helper to check if order matches filter
function orderMatchesFilter(order: Order, filterVal: string): boolean {
    if (filterVal === '' || filterVal === null) {
        return true
    }
    const orderStatus = order.OrderStatus
    if (orderStatus === filterVal) {
        return true
    }
    return false
}

function OrderList() {
    const nav = useNavigate()
    const { user } = useAuth()

    // state
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')
    const [filter, setFilter] = useState<string>('')

    // perms - check roles
    const userRole = user?.UserRole
    const canCreate = userRole === 'manager' || userRole === 'waiter'
    const canDel = userRole === 'manager'

    // load on mount
    useEffect(() => {
        let mounted = true

        async function load() {
            try {
                setLoading(true)
                const res = await getOrders()

                if (!mounted) return

                const hasError = res.error
                if (hasError) {
                    setErr(res.message)
                } else {
                    const data = res.data
                    if (data) {
                        setOrders(data)
                    } else {
                        setOrders([])
                    }
                }
            } catch {
                if (mounted) setErr('Failed to load orders')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        load()
        return () => { mounted = false }
    }, [])

    // filter orders - using loop
    function getFilteredOrders(): Order[] {
        const filterVal = filter
        if (filterVal === '' || filterVal === null) {
            return orders
        }

        const result: Order[] = []
        for (let i = 0; i < orders.length; i++) {
            const order = orders[i]
            const matches = orderMatchesFilter(order, filterVal)
            if (matches) {
                result.push(order)
            }
        }
        return result
    }

    const filteredOrders = getFilteredOrders()

    // loading
    if (loading) {
        return <div className="page-loading">Loading orders...</div>
    }

    // err
    if (err) {
        return <div className="page-error">Error: {err}</div>
    }

    return (
        <div className="order-list-page">
            {/* header */}
            <div className="page-header">
                <h1>Orders</h1>
                {canCreate && (
                    <Button onClick={() => nav('/orders/new')}>
                        New Order
                    </Button>
                )}
            </div>

            {/* filter dropdown */}
            <div className="filter-bar">
                <label htmlFor="statusFilter">Filter by Status:</label>
                <select
                    id="statusFilter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="form-select"
                >
                    <option value="">All Orders</option>
                    <option value="pending">Pending</option>
                    <option value="preparing">Preparing</option>
                    <option value="served">Served</option>
                    <option value="paid">Paid</option>
                </select>
            </div>

            {/* orders */}
            <div className="orders-list">
                {filteredOrders.length === 0 ? (
                    <p className="no-data">No orders found</p>
                ) : (
                    filteredOrders.map((o) => (
                        <Card key={o.OrderID} className="order-card">
                            <CardHeader>
                                <div className="order-header">
                                    <CardTitle>Order #{o.OrderID}</CardTitle>
                                    <span className={`order-status ${getStatusClr(o.OrderStatus)}`}>
                                        {o.OrderStatus}
                                    </span>
                                </div>
                                <CardDescription>
                                    Table {o.TableNumber}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="order-info">
                                    <p className="order-total">
                                        Total: ${o.TotalAmount.toFixed(2)}
                                    </p>
                                    <p className="order-date">
                                        {new Date(o.CreatedAt).toLocaleString()}
                                    </p>
                                </div>

                                <div className="order-actions">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => nav(`/orders/${o.OrderID}`)}
                                    >
                                        View Details
                                    </Button>
                                    {canDel && (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDel(o.OrderID)}
                                        >
                                            Delete
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )

    // reload - defined after return
    async function reloadOrders() {
        try {
            const res = await getOrders()
            const hasError = res.error
            if (hasError === false) {
                const data = res.data
                if (data) {
                    setOrders(data)
                }
            }
        } catch {
            // meh
        }
    }

    // delete - also after return
    async function handleDel(id: number) {
        const confirmed = confirm('Delete this order?')
        if (confirmed === false) {
            return
        }

        try {
            const res = await deleteOrder(id)
            const hasError = res.error

            if (hasError) {
                const msg = res.message
                alert(msg)
            } else {
                reloadOrders()
            }
        } catch {
            alert('Failed to delete order')
        }
    }
}

export default OrderList
