import api from '@/utils/axios'
import type { User, CreateUserData, UpdateUserData, ApiResponse } from '@/types'

// get all users - manager only
export async function getUsers(): Promise<ApiResponse<User[]>> {
    const res = await api.get('/users')
    return res.data
}

// get one user
export async function getUserById(id: number): Promise<ApiResponse<User>> {
    const res = await api.get(`/users/${id}`)
    return res.data
}

// create user
export async function createUser(data: CreateUserData): Promise<ApiResponse<User>> {
    const res = await api.post('/users', data)
    return res.data
}

// update user
export async function updateUser(id: number, data: UpdateUserData): Promise<ApiResponse<User>> {
    const res = await api.patch(`/users/${id}`, data)
    return res.data
}

// delete user
export async function deleteUser(id: number): Promise<ApiResponse<null>> {
    const res = await api.delete(`/users/${id}`)
    return res.data
}

// update password - separate endpoint
// had to check API docs for this one - it's POST not PATCH
export async function updatePassword(id: number, newPwd: string): Promise<ApiResponse<null>> {
    const res = await api.post(`/users/updatePassword/${id}`, { Password: newPwd })
    return res.data
}
