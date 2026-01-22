import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getTableById, createTable, updateTable } from '@/services/tableService'
import type { TableStatus } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

function TableForm() {
    const nav = useNavigate()
    const { id } = useParams()
    const isEdit = Boolean(id)

    // form
    const [tblNum, setTblNum] = useState('')
    const [cap, setCap] = useState('4')
    const [status, setStatus] = useState<TableStatus>('free')

    // ui
    const [loading, setLoading] = useState(false)
    const [err, setErr] = useState('')

    // load if editing
    useEffect(() => {
        if (isEdit && id) {
            loadTbl(parseInt(id))
        }
    }, [id, isEdit])

    // fetch table
    async function loadTbl(tableId: number) {
        try {
            setLoading(true)
            const res = await getTableById(tableId)

            if (res.error) {
                setErr(res.message)
            } else {
                const t = res.data
                setTblNum(t.TableNumber.toString())
                setCap(t.TableCapacity.toString())
                setStatus(t.TableStatus)
            }
        } catch {
            setErr('Failed to load table')
        } finally {
            setLoading(false)
        }
    }

    // submit
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setErr('')

        // validation
        if (!tblNum) {
            setErr('Please enter table number')
            return
        }

        const num = parseInt(tblNum)
        if (isNaN(num) || num < 1) {
            setErr('Table number must be a positive number')
            return
        }

        const capNum = parseInt(cap)
        if (isNaN(capNum) || capNum < 1) {
            setErr('Capacity must be a positive number')
            return
        }

        setLoading(true)

        try {
            const data = {
                TableNumber: num,
                TableCapacity: capNum,
                TableStatus: status
            }

            let res

            if (isEdit && id) {
                res = await updateTable(parseInt(id), data)
            } else {
                res = await createTable(data)
            }

            if (res.error) {
                setErr(res.message)
            } else {
                nav('/tables')
            }
        } catch {
            setErr('Failed to save table')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="table-form-page">
            <Card className="form-card">
                <CardHeader>
                    <CardTitle>{isEdit ? 'Edit Table' : 'Add New Table'}</CardTitle>
                    <CardDescription>
                        {isEdit ? 'Update table information' : 'Create a new table for your restaurant'}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* err */}
                        {err && (
                            <div className="error-box">{err}</div>
                        )}

                        {/* table num */}
                        <div className="space-y-2">
                            <Label htmlFor="tableNumber">Table Number</Label>
                            <Input
                                id="tableNumber"
                                type="number"
                                min="1"
                                placeholder="Enter table number"
                                value={tblNum}
                                onChange={(e) => setTblNum(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* capacity */}
                        <div className="space-y-2">
                            <Label htmlFor="capacity">Capacity (seats)</Label>
                            <Input
                                id="capacity"
                                type="number"
                                min="1"
                                placeholder="Enter capacity"
                                value={cap}
                                onChange={(e) => setCap(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* status */}
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                value={status}
                                onChange={(e) => setStatus(e.target.value as TableStatus)}
                                disabled={loading}
                                className="form-select"
                            >
                                <option value="free">Free</option>
                                <option value="occupied">Occupied</option>
                            </select>
                        </div>

                        {/* btns */}
                        <div className="form-buttons">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => nav('/tables')}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : (isEdit ? 'Update Table' : 'Create Table')}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default TableForm
