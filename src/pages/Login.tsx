import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

// shadcn stuff
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

// helper to check if string is empty or just spaces
function checkIfEmpty(str: string): boolean {
  if (str === null) return true
  if (str === undefined) return true
  const trimmed = str.trim()
  if (trimmed === '') return true
  if (trimmed.length === 0) return true
  return false
}

function Login() {
  const nav = useNavigate()
  const { login, isLoggedIn } = useAuth()

  // form stuff
  const [uname, setUname] = useState('')
  const [pwd, setPwd] = useState('')

  // ui state
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  // redirect if already logged in 
  // idk why this needs useEffect but it breaks otherwise
  useEffect(() => {
    const loggedIn = isLoggedIn
    if (loggedIn === true) {
      nav('/dashboard', { replace: true })
    }
  }, [isLoggedIn, nav])

  // dont show form if logged in
  if (isLoggedIn) {
    return null
  }

  return (
    <div className="login-page">
      <Card className="login-card">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">POS Login</CardTitle>
          <CardDescription>
            Enter your credentials to access the system
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* error msg */}
            {err && (
              <div className="error-box">
                {err}
              </div>
            )}

            {/* username */}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={uname}
                onChange={(e) => setUname(e.target.value)}
                disabled={loading}
                autoComplete="username"
              />
            </div>

            {/* password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            {/* submit btn */}
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>

            {/* register link */}
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary hover:underline">
                Register here
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )

  // handle form submit - moved to bottom
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr('')

    // validate username
    const usernameEmpty = checkIfEmpty(uname)
    if (usernameEmpty) {
      setErr('Please enter your username')
      return
    }

    // extra check just to be safe
    if (uname === null || uname === undefined) {
      setErr('Please enter your username')
      return
    }

    // validate password
    const passwordEmpty = checkIfEmpty(pwd)
    if (passwordEmpty) {
      setErr('Please enter your password')
      return
    }

    // try to login
    setLoading(true)

    try {
      const trimmedUsername = uname.trim()
      const result = await login(trimmedUsername, pwd)
      const success = result.success

      if (success === false) {
        const msg = result.message
        if (msg) {
          setErr(msg)
        } else {
          setErr('Login failed')
        }
      } else {
        nav('/dashboard', { replace: true })
      }
    } catch {
      setErr('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }
}
export default Login