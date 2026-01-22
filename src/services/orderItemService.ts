import api from '@/utils/axios'
import type { OrderItem, CreateOrderItemData, UpdateOrderItemData, ApiResponse } from '@/types'

// get all order items - not sure when you'd use this
// might be useful for reporting or something
export async function getOrderItems(): Promise<ApiResponse<OrderItem[]>> {
    const res = await api.get('/order-items')
    return res.data
}

// get one
export async function getOrderItemById(id: number): Promise<ApiResponse<OrderItem>> {
    const res = await api.get(`/order-items/${id}`)
    return res.data
}

// get items for an order - this is the useful one
export async function getItemsByOrder(orderId: number): Promise<ApiResponse<OrderItem[]>> {
    const res = await api.get(`/order-items/order/${orderId}`)
    return res.data
}

// get by menu item - idk why youd need this but its in the api
export async function getItemsByMenuItem(menuItemId: number): Promise<ApiResponse<OrderItem[]>> {
    const res = await api.get(`/order-items/menu-item/${menuItemId}`)
    return res.data
}

// create order item
export async function createOrderItem(data: CreateOrderItemData): Promise<ApiResponse<OrderItem>> {
    const res = await api.post('/order-items', data)
    return res.data
}

// update order item
export async function updateOrderItem(id: number, data: UpdateOrderItemData): Promise<ApiResponse<OrderItem>> {
    const res = await api.patch(`/order-items/${id}`, data)
    return res.data
}

// delete order item
export async function deleteOrderItem(id: number): Promise<ApiResponse<null>> {
    const res = await api.delete(`/order-items/${id}`)
    return res.data
}
