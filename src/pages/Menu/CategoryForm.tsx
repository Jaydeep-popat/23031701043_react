import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCategoryById, createCategory, updateCategory } from '@/services/menuService'

// ui
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

function CategoryForm() {
    const nav = useNavigate()
    const { id } = useParams()
    const isEdit = Boolean(id)

    // form
    const [name, setName] = useState('')
    const [imgPath, setImgPath] = useState('')

    // ui
    const [loading, setLoading] = useState(false)
    const [err, setErr] = useState('')

    // load if editing
    useEffect(() => {
        if (isEdit && id) {
            loadCat(parseInt(id))
        }
    }, [id, isEdit])

    // fetch category
    async function loadCat(catId: number) {
        try {
            setLoading(true)
            const res = await getCategoryById(catId)

            if (res.error) {
                setErr(res.message)
            } else {
                const c = res.data
                setName(c.MenuCategoryName)
                setImgPath(c.MenuCategoryImagePath || '')
            }
        } catch {
            setErr('Failed to load category')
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
            setErr('Please enter category name')
            return
        }

        setLoading(true)

        try {
            const data = {
                MenuCategoryName: name.trim(),
                MenuCategoryImagePath: imgPath.trim() || undefined
            }

            let res

            if (isEdit && id) {
                res = await updateCategory(parseInt(id), data)
            } else {
                res = await createCategory(data)
            }

            if (res.error) {
                setErr(res.message)
            } else {
                nav('/menu/categories')
            }
        } catch {
            setErr('Failed to save category')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="category-form-page">
            <Card className="form-card">
                <CardHeader>
                    <CardTitle>{isEdit ? 'Edit Category' : 'Add New Category'}</CardTitle>
                    <CardDescription>
                        {isEdit ? 'Update category information' : 'Create a new menu category'}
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
                            <Label htmlFor="name">Category Name</Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="e.g. Appetizers, Main Course, Desserts"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={loading}
                            />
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
                                onClick={() => nav('/menu/categories')}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : (isEdit ? 'Update Category' : 'Create Category')}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default CategoryForm
