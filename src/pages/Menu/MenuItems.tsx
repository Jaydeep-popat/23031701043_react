import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { getItems, getItemsByCategory, deleteItem, getCategories } from '@/services/menuService'
import type { MenuItem, MenuCategory } from '@/types'

// ui
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

// ============================================
// MENU ITEMS PAGE
// created: 2025-07-10
// last modified: 2025-12-05
// author: student1
// ============================================

// old price formatter - replaced with toFixed(2)
// function formatPrice(price) {
//     return '$' + Math.round(price * 100) / 100
// }

// v2 price formatter - using template string now
function formatPriceV2(price: number): string {
    const formatted = price.toFixed(2)
    return '$' + formatted
}

// DEPRECATED: old category lookup - was too slow with large datasets
// kept here for reference - delete after testing new version
// function findCategoryName(categories, catId) {
//     for (var i = 0; i < categories.length; i++) {
//         if (categories[i].MenuCategoryID == catId) {
//             return categories[i].MenuCategoryName
//         }
//     }
//     return 'Unknown'
// }

function MenuItems() {
    const nav = useNavigate()
    const [searchParams] = useSearchParams()
    const catId = searchParams.get('category')
    const { user } = useAuth()

    // state
    const [items, setItems] = useState<MenuItem[]>([])
    const [cats, setCats] = useState<MenuCategory[]>([])
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState('')
    const [filterCat, setFilterCat] = useState(catId || '')

    // unused state from old feature - TODO: remove if not needed
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [sortOrder, _setSortOrder] = useState('name')  // was for sorting feature

    // manager check
    const canManage = user?.UserRole === 'manager'

    // load on mount
    // refactored 2025-11-15: combined two separate useEffects into one
    useEffect(() => {
        let mounted = true

        async function load() {
            try {
                setLoading(true)

                // get categories for dropdown
                // old way: const catRes = getCategories(); const catData = await catRes;
                const catRes = await getCategories()
                if (!mounted) return
                if (!catRes.error) {
                    const catData = catRes.data
                    if (catData) {
                        setCats(catData)
                    } else {
                        setCats([])
                    }
                }

                // get items - filtered or all
                let itemRes
                if (filterCat) {
                    // parse the filter value
                    const catIdNum = parseInt(filterCat)
                    itemRes = await getItemsByCategory(catIdNum)
                } else {
                    itemRes = await getItems()
                }

                if (!mounted) return

                const hasErr = itemRes.error
                if (hasErr) {
                    setErr(itemRes.message)
                } else {
                    const itemData = itemRes.data
                    if (itemData) {
                        setItems(itemData)
                    } else {
                        setItems([])
                    }
                }
            } catch {
                if (mounted) setErr('Failed to load menu items')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        load()
        return () => { mounted = false }
    }, [filterCat])

    // reload - simplified in 2025-10-01 refactor
    async function reloadItems() {
        try {
            let res
            if (filterCat) {
                const catIdNum = parseInt(filterCat)
                res = await getItemsByCategory(catIdNum)
            } else {
                res = await getItems()
            }
            const hasErr = res.error
            if (hasErr === false) {
                const data = res.data
                if (data) {
                    setItems(data)
                }
            }
        } catch {
            // meh - silent fail on refresh
            // old: console.log('reload failed')
        }
    }

    // delete
    // added confirm dialog 2025-09-20 after accidental deletions
    async function handleDel(id: number) {
        const confirmed = confirm('Delete this menu item?')
        if (confirmed === false) {
            return
        }

        try {
            const res = await deleteItem(id)
            const hasErr = res.error

            if (hasErr) {
                // old way: console.error(res.message)
                alert(res.message)
            } else {
                reloadItems()
            }
        } catch {
            alert('Failed to delete item')
        }
    }

    // get category name - using loop instead of find
    // optimized 2025-11-28: early return instead of flag variable
    function getCatName(categoryId: number): string {
        // old implementation with flag:
        // let result = 'Unknown'
        // let found = false
        // for (let i = 0; i < cats.length && !found; i++) {
        //     if (cats[i].MenuCategoryID === categoryId) {
        //         result = cats[i].MenuCategoryName
        //         found = true
        //     }
        // }
        // return result

        // new version - cleaner
        for (let i = 0; i < cats.length; i++) {
            const cat = cats[i]
            const catIdMatch = cat.MenuCategoryID === categoryId
            if (catIdMatch) {
                return cat.MenuCategoryName
            }
        }
        return 'Unknown'
    }

    // loading
    if (loading) {
        return <div className="page-loading">Loading menu items...</div>
    }

    // err
    if (err) {
        return <div className="page-error">Error: {err}</div>
    }

    return (
        <div className="menu-items-page">
            {/* header */}
            <div className="page-header">
                <h1>Menu Items</h1>
                {canManage && (
                    <Button onClick={() => nav('/menu/items/new')}>
                        Add Item
                    </Button>
                )}
            </div>

            {/* filter */}
            <div className="filter-bar">
                <label htmlFor="categoryFilter">Filter by Category:</label>
                <select
                    id="categoryFilter"
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    className="form-select"
                >
                    <option value="">All Categories</option>
                    {cats.map((c) => (
                        <option key={c.MenuCategoryID} value={c.MenuCategoryID}>
                            {c.MenuCategoryName}
                        </option>
                    ))}
                </select>
            </div>

            {/* grid */}
            <div className="items-grid">
                {items.length === 0 ? (
                    <p className="no-data">No menu items found</p>
                ) : (
                    items.map((item) => (
                        <Card key={item.MenuItemID} className="item-card">
                            <CardHeader>
                                <CardTitle>{item.MenuItemName}</CardTitle>
                                <CardDescription>
                                    {getCatName(item.MenuCategoryID)}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {item.MenuItemImagePath && (
                                    <img
                                        src={item.MenuItemImagePath}
                                        alt={item.MenuItemName}
                                        className="item-image"
                                    />
                                )}

                                <p className="item-price">
                                    {formatPriceV2(item.MenuItemPrice)}
                                </p>

                                {/* actions */}
                                {canManage && (
                                    <div className="item-actions">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => nav(`/menu/items/edit/${item.MenuItemID}`)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDel(item.MenuItemID)}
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
        </div>
    )
}

// ============================================
// UNUSED HELPERS - from old features
// TODO: clean up in next sprint
// ============================================

// was planning to add search but ran out of time
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function _searchItems(items: MenuItem[], query: string): MenuItem[] {
    const results: MenuItem[] = []
    const lowerQuery = query.toLowerCase()
    for (let i = 0; i < items.length; i++) {
        const itemName = items[i].MenuItemName.toLowerCase()
        if (itemName.indexOf(lowerQuery) !== -1) {
            results.push(items[i])
        }
    }
    return results
}

export default MenuItems
