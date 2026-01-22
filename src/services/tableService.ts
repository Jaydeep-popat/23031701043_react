import api from '@/utils/axios'
import type { Table, CreateTableData, UpdateTableData, ApiResponse } from '@/types'

// ============================================
// TABLE SERVICE
// API calls for table management
// v1: 2025-06-20
// v2: 2025-09-15 - added TypeScript types
// ============================================

// get all tables
export async function getTables(): Promise<ApiResponse<Table[]>> {
    const res = await api.get('/tables')
    // old way returned res directly, now return res.data
    return res.data
}

// get one table
export async function getTableById(id: number): Promise<ApiResponse<Table>> {
    // using template string - cleaner than concat
    const url = `/tables/${id}`
    const res = await api.get(url)
    return res.data
}

// get tables by restaurant - not sure if we need this but leaving it
// added 2025-07-10, never actually used in frontend
// might be useful later for filtering or something
export async function getTablesByRestaurant(restId: number): Promise<ApiResponse<Table[]>> {
    // old: const url = '/tables/restaurant/' + restId
    const url = `/tables/restaurant/${restId}`
    const res = await api.get(url)
    return res.data
}

// create table - manager only
// updated 2025-08-25: removed client-side validation
export async function createTable(data: CreateTableData): Promise<ApiResponse<Table>> {
    // old validation - now done on backend
    // if (data.TableNumber < 1) {
    //     return { error: true, message: 'Invalid table number' }
    // }

    const res = await api.post('/tables', data)
    return res.data
}

// update table
// same as create but with PATCH
export async function updateTable(id: number, data: UpdateTableData): Promise<ApiResponse<Table>> {
    const url = `/tables/${id}`
    const res = await api.patch(url, data)
    return res.data
}

// delete table
// added confirm requirement in UI - 2025-09-05
export async function deleteTable(id: number): Promise<ApiResponse<null>> {
    const url = `/tables/${id}`
    const res = await api.delete(url)
    return res.data
}

// ============================================
// HELPERS - moved from component
// ============================================

// old status toggle - was in TableList component
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function _toggleTableStatus(currentStatus: string): string {
    // simple toggle between free and occupied
    if (currentStatus === 'free') {
        return 'occupied'
    }
    return 'free'
}

// batch status update - never finished
// TODO: might be useful for closing time
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function _setAllTablesFree(): Promise<void> {
    // would need to get all tables and update each
    throw new Error('Not implemented')
}
