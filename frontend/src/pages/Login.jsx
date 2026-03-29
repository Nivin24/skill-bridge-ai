import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { Logo, Input, Btn, Card } from '../components/UI'

export default function Login() {
  const nav = useNavigate()
  const { setUser } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await login(form.email, form.password)
      setUser(res.user)
      nav('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center',
      justifyContent:'center', background:'var(--cream)', padding:24,
    }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <Logo />
          <p style={{ marginTop:10, fontSize:14, color:'var(--muted)' }}>Welcome back</p>
        </div>

        <Card style={{ padding:'36px 32px' }}>
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
            {error && (
              <div style={{ fontSize:13, color:'var(--coral)', background:'#fdf2ef', padding:'10px 14px', borderRadius:'var(--radius)', border:'1px solid rgba(212,97,74,0.2)' }}>
                {error}
              </div>
            )}
            <Btn type="submit" variant="dark" disabled={loading} style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
              {loading ? 'Logging in…' : 'Log in →'}
            </Btn>
          </form>
        </Card>

        <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--muted)' }}>
          No account?{' '}
          <Link to="/register" style={{ color:'var(--ink)', fontWeight:500 }}>Sign up free</Link>
        </p>
      </div>
    </div>
  )
}
