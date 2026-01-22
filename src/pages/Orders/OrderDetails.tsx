import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { getOrderById, updateOrderStatus } from '@/services/orderService'
import { getItemsByOrder, deleteOrderItem } from '@/services/orderItemService'
import type { Order, OrderItem, OrderStatus } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

function OrderDetails() {
    const nav = useNavigate()
    const { id } = useParams()
    const { user } = useAuth()

    // state
    const [order, setOrder] = useState<Order | null>(null)
    const [items, setItems] = useState<OrderItem[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')

    // role checks
    const isManager = user?.UserRole === 'manager'
    const isChef = user?.UserRole === 'chef'
    const isCashier = user?.UserRole === 'cashier'
    const isWaiter = user?.UserRole === 'waiter'

    // load on mount
    useEffect(() => {
        let mounted = true

        async function load(orderId: number) {
            try {
                setLoading(true)

                const [orderRes, itemsRes] = await Promise.all([
                    getOrderById(orderId),
                    getItemsByOrder(orderId)
                ])

                if (!mounted) return

                if (orderRes.error) {
                    setErr(orderRes.message)
                } else {
                    setOrder(orderRes.data)
                }

                if (!itemsRes.error) {
                    setItems(itemsRes.data || [])
                }
            } catch {
                if (mounted) {
                    setErr('Failed to load order')
                }
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        if (id) {
            load(parseInt(id))
        }

        return () => { mounted = false }
    }, [id])

    // reload data
    async function reload(orderId: number) {
        try {
            const [orderRes, itemsRes] = await Promise.all([
                getOrderById(orderId),
                getItemsByOrder(orderId)
            ])

            if (orderRes.error) {
                setErr(orderRes.message)
            } else {
                setOrder(orderRes.data)
            }

            if (!itemsRes.error) {
                setItems(itemsRes.data || [])
            }
        } catch {
            setErr('Failed to load order')
        }
    }

    // update status
    async function handleStatusUpdate(newStatus: OrderStatus) {
        if (!order) return

        try {
            const res = await updateOrderStatus(order.OrderID, newStatus)

            if (res.error) {
                alert(res.message)
            } else {
                reload(order.OrderID)
            }
        } catch {
            alert('Failed to update status')
        }
    }

    // del item
    async function handleDelItem(itemId: number) {
        if (!order) return

        if (!confirm('Remove this item?')) {
            return
        }

        try {
            const res = await deleteOrderItem(itemId)

            if (res.error) {
                alert(res.message)
            } else {
                reload(order.OrderID)
            }
        } catch {
            alert('Failed to remove item')
        }
    }

    // status btns based on role
    function getStatusBtns() {
        if (!order) return null

        const btns = []
        const status = order.OrderStatus

        // chef can start preparing or mark served
        if ((isChef || isManager) && status === 'pending') {
            btns.push(
                <Button key="prep" onClick={() => handleStatusUpdate('preparing')}>
                    Start Preparing
                </Button>
            )
        }

        if ((isChef || isManager) && status === 'preparing') {
            btns.push(
                <Button key="served" onClick={() => handleStatusUpdate('served')}>
                    Mark as Served
                </Button>
            )
        }

        // cashier marks as paid
        if ((isCashier || isManager) && status === 'served') {
            btns.push(
                <Button key="paid" onClick={() => handleStatusUpdate('paid')}>
                    Mark as Paid
                </Button>
            )
        }

        return btns.length > 0 ? (
            <div className="status-actions">{btns}</div>
        ) : null
    }

    // loading
    if (loading) {
        return <div className="page-loading">Loading order...</div>
    }

    // err
    if (err || !order) {
        return <div className="page-error">Error: {err || 'Order not found'}</div>
    }

    return (
        <div className="order-details-page">
            {/* back btn */}
            <Button variant="outline" onClick={() => nav('/orders')} className="back-button">
                ← Back to Orders
            </Button>

            {/* order header */}
            <Card className="order-header-card">
                <CardHeader>
                    <div className="order-title-row">
                        <CardTitle>Order #{order.OrderID}</CardTitle>
                        <span className={`order-status status-${order.OrderStatus}`}>
                            {order.OrderStatus}
                        </span>
                    </div>
                    <CardDescription>
                        Table {order.TableNumber} • Created: {new Date(order.CreatedAt).toLocaleString()}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="order-summary">
                        <div className="total-amount">
                            <span>Total Amount:</span>
                            <strong>${order.TotalAmount.toFixed(2)}</strong>
                        </div>
                        {getStatusBtns()}
                    </div>
                </CardContent>
            </Card>

            {/* items */}
            <div className="order-items-section">
                <div className="section-header">
                    <h2>Order Items</h2>
                </div>

                {items.length === 0 ? (
                    <p className="no-data">No items in this order</p>
                ) : (
                    <div className="items-list">
                        {items.map((item) => (
                            <Card key={item.OrderItemID} className="order-item-card">
                                <CardContent className="item-content">
                                    <div className="item-info">
                                        <span className="item-name">{item.MenuItemName}</span>
                                        <span className="item-price">${item.MenuItemPrice?.toFixed(2)}</span>
                                    </div>
                                    <div className="item-details">
                                        <span className="item-quantity">Qty: {item.Quantity}</span>
                                        <span className="item-subtotal">Subtotal: ${item.SubTotal.toFixed(2)}</span>
                                    </div>
                                    {(isWaiter || isManager) && order.OrderStatus === 'pending' && (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelItem(item.OrderItemID)}
                                        >
                                            Remove
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default OrderDetails
