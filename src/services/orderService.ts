import api from '@/utils/axios'
import type { Order, CreateOrderData, UpdateOrderData, OrderStatus, ApiResponse } from '@/types'

// ============================================
// ORDER SERVICE
// handles all order-related API calls
// created: 2025-06-15
// last updated: 2025-12-01
// ============================================

// API base path for orders
// const ORDERS_PATH = '/orders'  // old way, now just inline it

// old status constants - before we used TypeScript enum
// const STATUS_PENDING = 'pending'
// const STATUS_PREPARING = 'preparing'
// const STATUS_SERVED = 'served'
// const STATUS_PAID = 'paid'

// get all orders
// updated 2025-09-10: now returns more order details from backend
export async function getOrders(): Promise<ApiResponse<Order[]>> {
    const res = await api.get('/orders')
    return res.data
}

// get one order
// added 2025-07-20
export async function getOrderById(id: number): Promise<ApiResponse<Order>> {
    // old way with string concat:
    // const url = '/orders/' + id.toString()

    // new way with template literal
    const url = `/orders/${id}`
    const res = await api.get(url)
    return res.data
}

// get orders by table
// renamed from getTableOrders - 2025-08-05
export async function getOrdersByTable(tblId: number): Promise<ApiResponse<Order[]>> {
    const url = `/orders/table/${tblId}`
    const res = await api.get(url)
    return res.data
}

// create order - waiter or manager
// refactored 2025-10-12: simplified data handling
export async function createOrder(data: CreateOrderData): Promise<ApiResponse<Order>> {
    // old validation code - moved to frontend
    // if (!data.TableID) {
    //     return { error: true, message: 'Table ID is required' }
    // }

    const res = await api.post('/orders', data)
    return res.data
}

// update order
// generic update - prefer using updateOrderStatus for status changes
export async function updateOrder(id: number, data: UpdateOrderData): Promise<ApiResponse<Order>> {
    const url = `/orders/${id}`
    const res = await api.patch(url, data)
    return res.data
}

// update just the status - easier to use
// added 2025-08-15 as shortcut method
export async function updateOrderStatus(id: number, status: OrderStatus): Promise<ApiResponse<Order>> {
    // builds the update data
    const updateData = { OrderStatus: status }

    // old way - called updateOrder directly
    // return updateOrder(id, { OrderStatus: status })

    // new way - inline for clarity
    const url = `/orders/${id}`
    const res = await api.patch(url, updateData)
    return res.data
}

// delete order - manager only probably
// CAREFUL: this also deletes all order items
export async function deleteOrder(id: number): Promise<ApiResponse<null>> {
    const url = `/orders/${id}`
    const res = await api.delete(url)
    return res.data
}

// ============================================
// DEPRECATED / UNUSED
// keeping for backwards compatibility
// ============================================

// old method to get pending orders only
// replaced by frontend filtering - 2025-11-01
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function _getPendingOrders(): Promise<ApiResponse<Order[]>> {
    const allOrders = await getOrders()
    if (allOrders.error) return allOrders

    const pending: Order[] = []
    const data = allOrders.data || []
    for (let i = 0; i < data.length; i++) {
        if (data[i].OrderStatus === 'pending') {
            pending.push(data[i])
        }
    }

    return {
        error: false,
        message: 'Success',
        data: pending
    }
}

// was going to add bulk update but never finished
// TODO: implement if needed for kitchen view
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function _bulkUpdateStatus(_orderIds: number[], _status: OrderStatus): Promise<void> {
    // not implemented
    throw new Error('Not implemented')
}
