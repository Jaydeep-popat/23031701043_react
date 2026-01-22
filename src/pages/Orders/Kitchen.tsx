import { useState, useEffect } from 'react'
import { getOrders, updateOrderStatus } from '@/services/orderService'
import { getItemsByOrder } from '@/services/orderItemService'
import type { Order, OrderItem, OrderStatus } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// refresh interval in ms - 30 seconds
const REFRESH_INTERVAL = 30000

// order with items attached
interface KitchenOrder extends Order {
    items: OrderItem[]
}

// helper to check if order should show in kitchen
function shouldShowInKitchen(order: Order): boolean {
    const status = order.OrderStatus
    if (status === 'pending') {
        return true
    }
    if (status === 'preparing') {
        return true
    }
    return false
}

// helper to build kitchen order object
function buildKitchenOrder(order: Order, items: OrderItem[]): KitchenOrder {
    const kitchenOrder: KitchenOrder = {
        OrderID: order.OrderID,
        TableID: order.TableID,
        TableNumber: order.TableNumber,
        OrderStatus: order.OrderStatus,
        TotalAmount: order.TotalAmount,
        CreatedAt: order.CreatedAt,
        RestaurantID: order.RestaurantID,
        items: items
    }
    return kitchenOrder
}

function Kitchen() {
    // state
    const [orders, setOrders] = useState<KitchenOrder[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')

    // load on mount + auto refresh
    useEffect(() => {
        let mounted = true

        async function load() {
            try {
                setLoading(true)
                const res = await getOrders()

                if (!mounted) return

                const hasErr = res.error
                if (hasErr) {
                    const msg = res.message
                    setErr(msg)
                    return
                }

                // filter active orders - using loop
                const allOrders = res.data || []
                const activeOrders: Order[] = []
                for (let i = 0; i < allOrders.length; i++) {
                    const o = allOrders[i]
                    const shouldShow = shouldShowInKitchen(o)
                    if (shouldShow) {
                        activeOrders.push(o)
                    }
                }

                // fetch items for each order - one by one
                const ordersWithItems: KitchenOrder[] = []
                for (let i = 0; i < activeOrders.length; i++) {
                    const o = activeOrders[i]
                    const itemsRes = await getItemsByOrder(o.OrderID)

                    let orderItems: OrderItem[] = []
                    const itemsHasErr = itemsRes.error
                    if (itemsHasErr === false) {
                        const itemsData = itemsRes.data
                        if (itemsData) {
                            orderItems = itemsData
                        }
                    }

                    const kitchenOrder = buildKitchenOrder(o, orderItems)
                    ordersWithItems.push(kitchenOrder)
                }

                if (mounted) {
                    setOrders(ordersWithItems)
                }
            } catch {
                if (mounted) setErr('Failed to load orders')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        load()

        // refresh every 30s - kitchen display needs to stay updated
        const intervalId = setInterval(load, REFRESH_INTERVAL)

        return () => {
            mounted = false
            clearInterval(intervalId)
        }
    }, [])

    // loading
    if (loading) {
        return <div className="page-loading">Loading kitchen orders...</div>
    }

    // err
    if (err) {
        return <div className="page-error">Error: {err}</div>
    }

    return (
        <div className="kitchen-page">
            {/* header */}
            <div className="page-header">
                <h1>🍳 Kitchen Display</h1>
            </div>

            {orders.length === 0 ? (
                <div className="no-orders">
                    <p>No active orders</p>
                    <span>Waiting for new orders...</span>
                </div>
            ) : (
                <div className="kitchen-orders">
                    {orders.map((o) => (
                        <Card
                            key={o.OrderID}
                            className={`kitchen-order-card ${o.OrderStatus}`}
                        >
                            <CardHeader>
                                <div className="order-header">
                                    <CardTitle>Order #{o.OrderID}</CardTitle>
                                    <span className={`order-status status-${o.OrderStatus}`}>
                                        {o.OrderStatus}
                                    </span>
                                </div>
                                <p>Table {o.TableNumber}</p>
                            </CardHeader>
                            <CardContent>
                                {/* items list */}
                                <div className="kitchen-items">
                                    {o.items.map((item) => (
                                        <div key={item.OrderItemID} className="kitchen-item">
                                            <span className="item-quantity">{item.Quantity}x</span>
                                            <span className="item-name">{item.MenuItemName}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* action btns */}
                                <div className="kitchen-actions">
                                    {o.OrderStatus === 'pending' && (
                                        <Button
                                            className="start-btn"
                                            onClick={() => handleStatus(o.OrderID, 'preparing')}
                                        >
                                            Start Preparing
                                        </Button>
                                    )}
                                    {o.OrderStatus === 'preparing' && (
                                        <Button
                                            className="done-btn"
                                            onClick={() => handleStatus(o.OrderID, 'served')}
                                        >
                                            Mark as Ready
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )

    // reload fn - placed after return
    async function reload() {
        try {
            const res = await getOrders()
            const hasErr = res.error
            if (hasErr) return

            // filter active orders - loop version
            const allOrders = res.data || []
            const activeOrders: Order[] = []
            for (let i = 0; i < allOrders.length; i++) {
                const o = allOrders[i]
                const shouldShow = shouldShowInKitchen(o)
                if (shouldShow) {
                    activeOrders.push(o)
                }
            }

            // fetch items for each - loop version
            const ordersWithItems: KitchenOrder[] = []
            for (let i = 0; i < activeOrders.length; i++) {
                const o = activeOrders[i]
                const itemsRes = await getItemsByOrder(o.OrderID)

                let orderItems: OrderItem[] = []
                const itemsHasErr = itemsRes.error
                if (itemsHasErr === false) {
                    const itemsData = itemsRes.data
                    if (itemsData) {
                        orderItems = itemsData
                    }
                }

                const kitchenOrder = buildKitchenOrder(o, orderItems)
                ordersWithItems.push(kitchenOrder)
            }

            setOrders(ordersWithItems)
        } catch {
            // whatever
        }
    }

    // update status - also after return
    async function handleStatus(orderId: number, newStatus: OrderStatus) {
        try {
            const res = await updateOrderStatus(orderId, newStatus)
            const hasErr = res.error
            if (hasErr) {
                const msg = res.message
                alert(msg)
            } else {
                reload()
            }
        } catch {
            alert('Failed to update')
        }
    }
}

export default Kitchen
