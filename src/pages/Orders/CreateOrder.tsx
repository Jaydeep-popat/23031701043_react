import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getTables } from '@/services/tableService'
import { getItems, getCategories } from '@/services/menuService'
import { createOrder } from '@/services/orderService'
import { createOrderItem } from '@/services/orderItemService'
import type { Table, MenuItem, MenuCategory } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// cart item - what we store in the cart
interface CartItem {
    item: MenuItem
    qty: number
}

// helper to check if table is available
function isTableFree(table: Table): boolean {
    const status = table.TableStatus
    if (status === 'free') {
        return true
    }
    return false
}

// helper to safely multiply two numbers
function safeMultiply(a: number, b: number): number {
    if (a === null || a === undefined) return 0
    if (b === null || b === undefined) return 0
    const result = a * b
    return result
}

function CreateOrder() {
    const nav = useNavigate()

    // data
    const [tbls, setTbls] = useState<Table[]>([])
    const [cats, setCats] = useState<MenuCategory[]>([])
    const [items, setItems] = useState<MenuItem[]>([])

    // selection
    const [selTable, setSelTable] = useState<number | null>(null)
    const [selCat, setSelCat] = useState<number | null>(null)
    const [cart, setCart] = useState<CartItem[]>([])

    // ui
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [err, setErr] = useState('')

    // load data on mount
    useEffect(() => {
        let mounted = true

        async function load() {
            try {
                setLoading(true)
                const [tblRes, catRes, itemRes] = await Promise.all([
                    getTables(),
                    getCategories(),
                    getItems()
                ])

                if (!mounted) return

                if (!tblRes.error) {
                    // only show free tables - using loop instead of filter
                    const freeTables: Table[] = []
                    const allTables = tblRes.data || []
                    for (let i = 0; i < allTables.length; i++) {
                        const t = allTables[i]
                        const isFree = isTableFree(t)
                        if (isFree === true) {
                            freeTables.push(t)
                        }
                    }
                    setTbls(freeTables)
                }
                if (!catRes.error) {
                    const catData = catRes.data
                    if (catData) {
                        setCats(catData)
                    } else {
                        setCats([])
                    }
                }
                if (!itemRes.error) {
                    const itemData = itemRes.data
                    if (itemData) {
                        setItems(itemData)
                    } else {
                        setItems([])
                    }
                }
            } catch {
                if (mounted) {
                    setErr('Failed to load data')
                }
            } finally {
                if (mounted) {
                    setLoading(false)
                }
            }
        }

        load()
        return () => { mounted = false }
    }, [])

    // filter items by selected category - basic loop version
    function getDisplayItems(): MenuItem[] {
        const catFilter = selCat
        if (catFilter === null) {
            return items
        }

        const filtered: MenuItem[] = []
        for (let i = 0; i < items.length; i++) {
            const item = items[i]
            const itemCat = item.MenuCategoryID
            if (itemCat === catFilter) {
                filtered.push(item)
            }
        }
        return filtered
    }

    const displayItems = getDisplayItems()

    // calc total - loop version instead of reduce
    function calcTotal(): number {
        let sum = 0
        for (let i = 0; i < cart.length; i++) {
            const cartItem = cart[i]
            const price = cartItem.item.MenuItemPrice
            const qty = cartItem.qty
            const itemTotal = safeMultiply(price, qty)
            sum = sum + itemTotal
        }
        return sum
    }

    const total = calcTotal()

    // loading
    if (loading) {
        return <div className="page-loading">Loading...</div>
    }

    return (
        <div className="create-order-page">
            {/* header */}
            <div className="page-header">
                <h1>Create New Order</h1>
                <Button variant="outline" onClick={() => nav('/orders')}>
                    Cancel
                </Button>
            </div>

            {err && <div className="error-box">{err}</div>}

            <div className="order-layout">
                {/* menu section */}
                <div className="menu-section">
                    {/* table selection */}
                    <Card className="table-selection">
                        <CardHeader>
                            <CardTitle>Select Table</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="table-buttons">
                                {tbls.length === 0 ? (
                                    <p className="no-data">No free tables available</p>
                                ) : (
                                    tbls.map((t) => (
                                        <Button
                                            key={t.TableID}
                                            variant={selTable === t.TableID ? 'default' : 'outline'}
                                            onClick={() => setSelTable(t.TableID)}
                                        >
                                            Table {t.TableNumber}
                                        </Button>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* category tabs */}
                    <div className="category-tabs">
                        <Button
                            variant={selCat === null ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelCat(null)}
                        >
                            All
                        </Button>
                        {cats.map((c) => (
                            <Button
                                key={c.MenuCategoryID}
                                variant={selCat === c.MenuCategoryID ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setSelCat(c.MenuCategoryID)}
                            >
                                {c.MenuCategoryName}
                            </Button>
                        ))}
                    </div>

                    {/* items grid */}
                    <div className="menu-items-grid">
                        {displayItems.map((item) => (
                            <Card
                                key={item.MenuItemID}
                                className="menu-item-card"
                                onClick={() => addToCart(item)}
                            >
                                <CardContent>
                                    <span className="item-name">{item.MenuItemName}</span>
                                    <span className="item-price">${item.MenuItemPrice.toFixed(2)}</span>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* cart */}
                <div className="cart-section">
                    <Card className="cart-card">
                        <CardHeader>
                            <CardTitle>Order Cart</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {cart.length === 0 ? (
                                <p className="no-data">No items added</p>
                            ) : (
                                <div className="cart-items">
                                    {cart.map((c) => (
                                        <div key={c.item.MenuItemID} className="cart-item">
                                            <div className="cart-item-info">
                                                <span className="cart-item-name">{c.item.MenuItemName}</span>
                                                <span className="cart-item-price">
                                                    ${safeMultiply(c.item.MenuItemPrice, c.qty).toFixed(2)}
                                                </span>
                                            </div>
                                            <div className="quantity-controls">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => updateQty(c.item.MenuItemID, c.qty - 1)}
                                                >
                                                    -
                                                </Button>
                                                <span className="quantity">{c.qty}</span>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => updateQty(c.item.MenuItemID, c.qty + 1)}
                                                >
                                                    +
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="cart-total">
                                <span>Total:</span>
                                <strong>${total.toFixed(2)}</strong>
                            </div>

                            <Button
                                className="submit-order-btn"
                                onClick={handleSubmit}
                                disabled={submitting || !selTable || cart.length === 0}
                            >
                                {submitting ? 'Creating Order...' : 'Create Order'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )

    // add to cart - moved below return
    function addToCart(item: MenuItem) {
        // check if already in cart - using loop instead of find
        let existingIndex = -1
        for (let i = 0; i < cart.length; i++) {
            const cartItem = cart[i]
            const cartItemId = cartItem.item.MenuItemID
            const newItemId = item.MenuItemID
            if (cartItemId === newItemId) {
                existingIndex = i
                break
            }
        }

        const foundInCart = existingIndex !== -1

        if (foundInCart) {
            // already in cart - increase qty
            const newCart: CartItem[] = []
            for (let i = 0; i < cart.length; i++) {
                if (i === existingIndex) {
                    const oldQty = cart[i].qty
                    const newQty = oldQty + 1
                    newCart.push({ item: cart[i].item, qty: newQty })
                } else {
                    newCart.push(cart[i])
                }
            }
            setCart(newCart)
        } else {
            // not in cart - add new
            const newCart = [...cart]
            const newItem: CartItem = { item: item, qty: 1 }
            newCart.push(newItem)
            setCart(newCart)
        }
    }

    // update qty - also below return
    function updateQty(itemId: number, newQty: number) {
        const shouldRemove = newQty <= 0

        if (shouldRemove) {
            // remove from cart - loop version
            const newCart: CartItem[] = []
            for (let i = 0; i < cart.length; i++) {
                const cartItem = cart[i]
                const cartItemId = cartItem.item.MenuItemID
                const shouldKeep = cartItemId !== itemId
                if (shouldKeep) {
                    newCart.push(cart[i])
                }
            }
            setCart(newCart)
        } else {
            // update qty - loop version
            const newCart: CartItem[] = []
            for (let i = 0; i < cart.length; i++) {
                const cartItem = cart[i]
                const cartItemId = cartItem.item.MenuItemID
                const isTarget = cartItemId === itemId
                if (isTarget) {
                    newCart.push({ item: cartItem.item, qty: newQty })
                } else {
                    newCart.push(cart[i])
                }
            }
            setCart(newCart)
        }
    }

    // submit order - at the very end
    async function handleSubmit() {
        // validate table selection
        const tableSelected = selTable !== null
        if (tableSelected === false) {
            setErr('Please select a table')
            return
        }

        // validate cart not empty
        const cartLen = cart.length
        const cartEmpty = cartLen === 0
        if (cartEmpty) {
            setErr('Please add items to the order')
            return
        }

        setSubmitting(true)
        setErr('')

        try {
            // create the order first
            const orderData = {
                TableID: selTable,
                OrderStatus: 'pending' as const
            }
            const orderRes = await createOrder(orderData)

            const orderHasError = orderRes.error
            if (orderHasError) {
                const errMsg = orderRes.message
                if (errMsg) {
                    setErr(errMsg)
                } else {
                    setErr('Failed to create order')
                }
                setSubmitting(false)
                return
            }

            const orderId = orderRes.data.OrderID

            // add items one by one - simpler than Promise.allSettled
            let failCnt = 0
            for (let i = 0; i < cart.length; i++) {
                const cartItem = cart[i]
                const menuItemId = cartItem.item.MenuItemID
                const quantity = cartItem.qty

                try {
                    const itemData = {
                        OrderID: orderId,
                        MenuItemID: menuItemId,
                        Quantity: quantity
                    }
                    const res = await createOrderItem(itemData)
                    const hasErr = res.error
                    if (hasErr) {
                        failCnt = failCnt + 1
                    }
                } catch {
                    failCnt = failCnt + 1
                }
            }

            const hadFailures = failCnt > 0
            if (hadFailures) {
                // some failed but order exists
                const okCnt = cart.length - failCnt
                const errMsg = `Order created but ${failCnt} item(s) failed. ${okCnt} added.`
                setErr(errMsg)
            }

            // go to order page
            const orderUrl = `/orders/${orderId}`
            nav(orderUrl)

        } catch {
            setErr('Failed to create order. Please try again.')
            setSubmitting(false)
        }
    }
}

export default CreateOrder
