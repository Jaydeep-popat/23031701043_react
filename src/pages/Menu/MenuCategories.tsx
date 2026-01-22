import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { getCategories, deleteCategory } from '@/services/menuService'
import type { MenuCategory } from '@/types'

// shadcn
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function MenuCategories() {
    const nav = useNavigate()
    const { user } = useAuth()

    // state
    const [cats, setCats] = useState<MenuCategory[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')

    // manager check
    const canManage = user?.UserRole === 'manager'

    // load on mount w/ cleanup
    useEffect(() => {
        let mounted = true

        async function load() {
            try {
                setLoading(true)
                const res = await getCategories()

                if (!mounted) return

                if (res.error) {
                    setErr(res.message)
                } else {
                    setCats(res.data || [])
                }
            } catch {
                if (mounted) setErr('Failed to load categories')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        load()
        return () => { mounted = false }
    }, [])

    // reload fn
    async function reloadCats() {
        try {
            const res = await getCategories()
            if (!res.error) {
                setCats(res.data || [])
            }
        } catch {
            // eh
        }
    }

    // delete
    async function handleDel(id: number) {
        // warn user cuz this deletes items too
        if (!confirm('Delete this category? All items in this category will also be deleted.')) {
            return
        }

        try {
            const res = await deleteCategory(id)

            if (res.error) {
                alert(res.message)
            } else {
                reloadCats()
            }
        } catch {
            alert('Failed to delete category')
        }
    }

    // loading state
    if (loading) {
        return <div className="page-loading">Loading categories...</div>
    }

    // err state
    if (err) {
        return <div className="page-error">Error: {err}</div>
    }

    return (
        <div className="menu-categories-page">
            {/* header */}
            <div className="page-header">
                <h1>Menu Categories</h1>
                {canManage && (
                    <Button onClick={() => nav('/menu/categories/new')}>
                        Add Category
                    </Button>
                )}
            </div>

            {/* grid */}
            <div className="categories-grid">
                {cats.length === 0 ? (
                    <p className="no-data">No categories found. Add your first category!</p>
                ) : (
                    cats.map((c) => (
                        <Card
                            key={c.MenuCategoryID}
                            className="category-card"
                            onClick={() => nav(`/menu/items?category=${c.MenuCategoryID}`)}
                        >
                            <CardHeader>
                                <CardTitle>{c.MenuCategoryName}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {c.MenuCategoryImagePath && (
                                    <img
                                        src={c.MenuCategoryImagePath}
                                        alt={c.MenuCategoryName}
                                        className="category-image"
                                    />
                                )}

                                {/* btns - stop click propagation */}
                                {canManage && (
                                    <div className="category-actions" onClick={(e) => e.stopPropagation()}>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => nav(`/menu/categories/edit/${c.MenuCategoryID}`)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDel(c.MenuCategoryID)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* link to all items */}
            <div className="view-all-items">
                <Button variant="outline" onClick={() => nav('/menu/items')}>
                    View All Menu Items
                </Button>
            </div>
        </div>
    )
}

export default MenuCategories
