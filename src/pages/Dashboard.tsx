import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

// ui
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function Dashboard() {
    const nav = useNavigate()
    const { user, logout } = useAuth()

    // logout handler
    function handleLogout() {
        logout()
        nav('/login', { replace: true })
    }

    // get quick actions based on role
    function getActions() {
        const actions = []

        // manager stuff
        if (user?.UserRole === 'manager') {
            actions.push(
                { title: 'Manage Users', desc: 'Add or edit staff', link: '/users' },
                { title: 'Menu Settings', desc: 'Update menu items', link: '/menu/categories' },
            )
        }

        // waiter stuff
        if (user?.UserRole === 'waiter' || user?.UserRole === 'manager') {
            actions.push(
                { title: 'Tables', desc: 'View table status', link: '/tables' },
                { title: 'New Order', desc: 'Create a new order', link: '/orders/new' },
            )
        }

        // chef
        if (user?.UserRole === 'chef' || user?.UserRole === 'manager') {
            actions.push(
                { title: 'Kitchen', desc: 'Active orders', link: '/kitchen' },
            )
        }

        // cashier
        if (user?.UserRole === 'cashier' || user?.UserRole === 'manager') {
            actions.push(
                { title: 'Orders', desc: 'Process payments', link: '/orders' },
            )
        }

        // everyone
        actions.push(
            { title: 'View Menu', desc: 'Browse menu items', link: '/menu/categories' },
        )

        return actions
    }

    const quickActions = getActions()

    return (
        <div className="dashboard-page">
            {/* header */}
            <header className="dashboard-header">
                <div>
                    <h1 className="text-xl font-bold">POS Dashboard</h1>
                    <p className="text-sm text-muted-foreground">
                        Restaurant ID: {user?.RestaurantID}
                    </p>
                </div>

                <div className="header-right">
                    <div className="user-badge">
                        <span className="user-name">{user?.UserName}</span>
                        <span className="user-role">{user?.UserRole}</span>
                    </div>
                    <Button variant="outline" onClick={handleLogout}>
                        Logout
                    </Button>
                </div>
            </header>

            {/* main */}
            <main className="dashboard-main">
                {/* welcome */}
                <Card className="welcome-card">
                    <CardHeader>
                        <CardTitle>Welcome back, {user?.UserName}!</CardTitle>
                        <CardDescription>
                            You are logged in as <strong>{user?.UserRole}</strong>.
                            Here's what you can do today.
                        </CardDescription>
                    </CardHeader>
                </Card>

                {/* quick actions */}
                <section className="quick-actions-section">
                    <h2 className="section-title">Quick Actions</h2>

                    <div className="actions-grid">
                        {quickActions.map((a, i) => (
                            <Card
                                key={i}
                                className="action-card"
                                onClick={() => nav(a.link)}
                            >
                                <CardHeader>
                                    <CardTitle className="text-lg">{a.title}</CardTitle>
                                    <CardDescription>{a.desc}</CardDescription>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    )
}

export default Dashboard
