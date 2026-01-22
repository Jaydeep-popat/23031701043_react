import api from '@/utils/axios'
import type { ApiResponse, Restaurant, UpdateRestaurantData } from '@/types'

// Get manager's restaurant
// note: this returns the restaurant for the logged in manager
export async function getRestaurant(): Promise<ApiResponse<Restaurant>> {
    const response = await api.get('/restaurants')
    return response.data
}

// Get restaurant by ID
// probably not used much but keeping it
export async function getRestaurantById(id: number): Promise<ApiResponse<Restaurant>> {
    const response = await api.get(`/restaurants/${id}`)
    return response.data
}

// Update restaurant (Manager only)
export async function updateRestaurant(id: number, data: UpdateRestaurantData): Promise<ApiResponse<Restaurant>> {
    const response = await api.patch(`/restaurants/${id}`, data)
    return response.data
}
