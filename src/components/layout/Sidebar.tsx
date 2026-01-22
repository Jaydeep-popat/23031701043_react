import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'

function Sidebar() {
    const nav = useNavigate()
    const { user, logout } = useAuth()

    // logout handler
    function handleLogout() {
        logout()
        nav('/login', { replace: true })
    }

    // get menu items based on role
    function getMenuItems() {
        const items = []

        // dashboard - everyone
        items.push({ path: '/dashboard', label: 'Dashboard', icon: '🏠' })

        // tables
        items.push({ path: '/tables', label: 'Tables', icon: '🪑' })

        // menu
        items.push({ path: '/menu/categories', label: 'Menu', icon: '📋' })

        // orders
        items.push({ path: '/orders', label: 'Orders', icon: '📝' })

        // new order - waiter + manager
        if (user?.UserRole === 'waiter' || user?.UserRole === 'manager') {
            items.push({ path: '/orders/new', label: 'New Order', icon: '➕' })
        }

        // kitchen - chef + manager
        if (user?.UserRole === 'chef' || user?.UserRole === 'manager') {
            items.push({ path: '/kitchen', label: 'Kitchen', icon: '🍳' })
        }

        // users - manager only
        if (user?.UserRole === 'manager') {
            items.push({ path: '/users', label: 'Staff', icon: '👥' })
        }

        return items
    }

    return (
        <aside className="sidebar">
            {/* logo */}
            <div className="sidebar-header">
                <h2 className="brand">🍽️ POS</h2>
            </div>

            {/* user info */}
            <div className="sidebar-user">
                <span className="user-name">{user?.UserName}</span>
                <span className="user-role">{user?.UserRole}</span>
            </div>

            {/* nav */}
            <nav className="sidebar-nav">
                {getMenuItems().map((item) => (
                    <a
                        key={item.path}
                        href={item.path}
                        className="nav-item"
                        onClick={(e) => {
                            e.preventDefault()
                            nav(item.path)
                        }}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.label}</span>
                    </a>
                ))}
            </nav>

            {/* logout */}
            <div className="sidebar-footer">
                <Button
                    variant="outline"
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </Button>
            </div>
        </aside>
    )
}

export default Sidebar
