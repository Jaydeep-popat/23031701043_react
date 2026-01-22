// ===== User Types =====
export type UserRole = 'manager' | 'waiter' | 'chef' | 'cashier'

export interface User {
    UserID: number
    UserName: string
    UserRole: UserRole
    RestaurantID: number
}

export interface CreateUserData {
    UserName: string
    Password: string
    UserRole: UserRole
}

export interface UpdateUserData {
    UserName?: string
    UserRole?: UserRole
}

// ===== Restaurant Types =====
export interface Restaurant {
    RestaurantID: number
    RestaurantName: string
}

export interface UpdateRestaurantData {
    RestaurantName: string
}

// ===== Table Types =====
export type TableStatus = 'free' | 'occupied'

export interface Table {
    TableID: number
    TableNumber: number
    TableCapacity: number
    TableStatus: TableStatus
    RestaurantID: number
}

export interface CreateTableData {
    TableNumber: number
    TableCapacity?: number
    TableStatus?: TableStatus
}

export interface UpdateTableData {
    TableNumber?: number
    TableCapacity?: number
    TableStatus?: TableStatus
}

// ===== Menu Category Types =====
export interface MenuCategory {
    MenuCategoryID: number
    MenuCategoryName: string
    MenuCategoryImagePath?: string
    RestaurantID: number
}

export interface CreateMenuCategoryData {
    MenuCategoryName: string
    MenuCategoryImagePath?: string
}

export interface UpdateMenuCategoryData {
    MenuCategoryName?: string
    MenuCategoryImagePath?: string
}

// ===== Menu Item Types =====
export interface MenuItem {
    MenuItemID: number
    MenuItemName: string
    MenuItemPrice: number
    MenuCategoryID: number
    MenuItemImagePath?: string
    RestaurantID: number
}

export interface CreateMenuItemData {
    MenuItemName: string
    MenuItemPrice: number
    MenuCategoryID: number
    MenuItemImagePath?: string
}

export interface UpdateMenuItemData {
    MenuItemName?: string
    MenuItemPrice?: number
    MenuCategoryID?: number
    MenuItemImagePath?: string
}

// ===== Order Types =====
export type OrderStatus = 'pending' | 'preparing' | 'served' | 'paid'

export interface Order {
    OrderID: number
    TableID: number
    TableNumber: number
    TotalAmount: number
    OrderStatus: OrderStatus
    RestaurantID: number
    CreatedAt: string
}

export interface CreateOrderData {
    TableID: number
    OrderStatus?: OrderStatus
}

export interface UpdateOrderData {
    TableID?: number
    TotalAmount?: number
    OrderStatus?: OrderStatus
}

// ===== Order Item Types =====
export interface OrderItem {
    OrderItemID: number
    OrderID: number
    MenuItemID: number
    MenuItemName?: string
    MenuItemPrice?: number
    Quantity: number
    SubTotal: number
}

export interface CreateOrderItemData {
    OrderID: number
    MenuItemID: number
    Quantity?: number
}

export interface UpdateOrderItemData {
    OrderID?: number
    MenuItemID?: number
    Quantity?: number
}

// ===== API Response Types =====
export interface ApiResponse<T = any> {
    error: boolean
    message: string
    data: T
}
