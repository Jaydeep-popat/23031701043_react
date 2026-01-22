import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getItemById, createItem, updateItem, getCategories } from '@/services/menuService'
import type { MenuCategory } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

function ItemForm() {
    const nav = useNavigate()
    const { id } = useParams()
    const isEdit = Boolean(id)

    // form
    const [name, setName] = useState('')
    const [price, setPrice] = useState('')
    const [catId, setCatId] = useState('')
    const [imgPath, setImgPath] = useState('')

    // data
    const [cats, setCats] = useState<MenuCategory[]>([])

    // ui
    const [loading, setLoading] = useState(false)
    const [err, setErr] = useState('')

    // load on mount
    useEffect(() => {
        loadCats()
        if (isEdit && id) {
            loadItem(parseInt(id))
        }
    }, [id, isEdit])

    // fetch cats for dropdown
    async function loadCats() {
        try {
            const res = await getCategories()
            if (!res.error) {
                setCats(res.data || [])
            }
        } catch {
            // whatever
        }
    }

    // fetch item
    async function loadItem(itemId: number) {
        try {
            setLoading(true)
            const res = await getItemById(itemId)

            if (res.error) {
                setErr(res.message)
            } else {
                const i = res.data
                setName(i.MenuItemName)
                setPrice(i.MenuItemPrice.toString())
                setCatId(i.MenuCategoryID.toString())
                setImgPath(i.MenuItemImagePath || '')
            }
        } catch {
            setErr('Failed to load item')
        } finally {
            setLoading(false)
        }
    }

    // submit
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setErr('')

        // validation
        if (!name.trim()) {
            setErr('Please enter item name')
            return
        }

        const priceNum = parseFloat(price)
        if (isNaN(priceNum) || priceNum <= 0) {
            setErr('Please enter a valid price')
            return
        }

        if (!catId) {
            setErr('Please select a category')
            return
        }

        setLoading(true)

        try {
            const data = {
                MenuItemName: name.trim(),
                MenuItemPrice: priceNum,
                MenuCategoryID: parseInt(catId),
                MenuItemImagePath: imgPath.trim() || undefined
            }

            let res

            if (isEdit && id) {
                res = await updateItem(parseInt(id), data)
            } else {
                res = await createItem(data)
            }

            if (res.error) {
                setErr(res.message)
            } else {
                nav('/menu/items')
            }
        } catch {
            setErr('Failed to save item')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="item-form-page">
            <Card className="form-card">
                <CardHeader>
                    <CardTitle>{isEdit ? 'Edit Menu Item' : 'Add New Menu Item'}</CardTitle>
                    <CardDescription>
                        {isEdit ? 'Update menu item information' : 'Create a new menu item'}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* err */}
                        {err && (
                            <div className="error-box">{err}</div>
                        )}

                        {/* name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Item Name</Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="e.g. Margherita Pizza"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* price */}
                        <div className="space-y-2">
                            <Label htmlFor="price">Price ($)</Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* category */}
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <select
                                id="category"
                                value={catId}
                                onChange={(e) => setCatId(e.target.value)}
                                disabled={loading}
                                className="form-select"
                            >
                                <option value="">Select a category</option>
                                {cats.map((c) => (
                                    <option key={c.MenuCategoryID} value={c.MenuCategoryID}>
                                        {c.MenuCategoryName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* img url */}
                        <div className="space-y-2">
                            <Label htmlFor="imagePath">Image URL (optional)</Label>
                            <Input
                                id="imagePath"
                                type="text"
                                placeholder="https://example.com/image.jpg"
                                value={imgPath}
                                onChange={(e) => setImgPath(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        {/* btns */}
                        <div className="form-buttons">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => nav('/menu/items')}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : (isEdit ? 'Update Item' : 'Create Item')}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default ItemForm
