import api from '@/utils/axios'
import type {
    MenuCategory, CreateMenuCategoryData, UpdateMenuCategoryData,
    MenuItem, CreateMenuItemData, UpdateMenuItemData,
    ApiResponse
} from '@/types'

// ========== CATEGORIES ==========

// get all categories
export async function getCategories(): Promise<ApiResponse<MenuCategory[]>> {
    const res = await api.get('/menu-categories')
    return res.data
}

// get one category
export async function getCategoryById(id: number): Promise<ApiResponse<MenuCategory>> {
    const res = await api.get(`/menu-categories/${id}`)
    return res.data
}

// get by restaurant - probably not needed but keeping it
// API has this endpoint so might as well keep the function
export async function getCategoriesByRestaurant(restId: number): Promise<ApiResponse<MenuCategory[]>> {
    const res = await api.get(`/menu-categories/restaurant/${restId}`)
    return res.data
}

// create - manager only
export async function createCategory(data: CreateMenuCategoryData): Promise<ApiResponse<MenuCategory>> {
    const res = await api.post('/menu-categories', data)
    return res.data
}

// update
export async function updateCategory(id: number, data: UpdateMenuCategoryData): Promise<ApiResponse<MenuCategory>> {
    const res = await api.patch(`/menu-categories/${id}`, data)
    return res.data
}

// delete - also deletes items in this category
export async function deleteCategory(id: number): Promise<ApiResponse<null>> {
    const res = await api.delete(`/menu-categories/${id}`)
    return res.data
}

// ========== ITEMS ==========

// get all items
export async function getItems(): Promise<ApiResponse<MenuItem[]>> {
    const res = await api.get('/menu-items')
    return res.data
}

// get one item
export async function getItemById(id: number): Promise<ApiResponse<MenuItem>> {
    const res = await api.get(`/menu-items/${id}`)
    return res.data
}

// get items by category
export async function getItemsByCategory(catId: number): Promise<ApiResponse<MenuItem[]>> {
    const res = await api.get(`/menu-items/category/${catId}`)
    return res.data
}

// create item
export async function createItem(data: CreateMenuItemData): Promise<ApiResponse<MenuItem>> {
    const res = await api.post('/menu-items', data)
    return res.data
}

// update item
export async function updateItem(id: number, data: UpdateMenuItemData): Promise<ApiResponse<MenuItem>> {
    const res = await api.patch(`/menu-items/${id}`, data)
    return res.data
}

// delete item
export async function deleteItem(id: number): Promise<ApiResponse<null>> {
    const res = await api.delete(`/menu-items/${id}`)
    return res.data
}
