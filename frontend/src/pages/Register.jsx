import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { Logo, Input, Btn, Card } from '../components/UI'

const LOCATIONS = ['India', 'Africa', 'Southeast Asia', 'Latin America', 'Other']
const GOALS     = ['Find employment', 'Start a small business', 'Earn extra income', 'Upskill & learn']

export default function Register() {
  const nav = useNavigate()
  const { setUser } = useAuth()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name:'', email:'', password:'', location:'', goal:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit() {
    setError('')
    setLoading(true)
    try {
      const res = await register(form)
      setUser(res.user)
      nav('/chat')
    } catch (err) {
      setError(err.message)
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center',
      justifyContent:'center', background:'var(--cream)', padding:24,
    }}>
      <div style={{ width:'100%', maxWidth:460 }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <Logo />
          <p style={{ marginTop:10, fontSize:14, color:'var(--muted)' }}>
            Create your free account — step {step} of 3
          </p>
          {/* progress */}
          <div style={{ height:3, background:'var(--border)', borderRadius:2, marginTop:16, overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${(step/3)*100}%`, background:'var(--gold)', borderRadius:2, transition:'width .3s' }} />
          </div>
        </div>

        <Card style={{ padding:'36px 32px' }}>
          {step === 1 && (
            <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
              <Input label="Your name" placeholder="First name" value={form.name} onChange={e => set('name', e.target.value)} autoFocus />
              <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
              <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password} onChange={e => set('password', e.target.value)} />
              {error && <div style={{ fontSize:13, color:'var(--coral)' }}>{error}</div>}
              <Btn variant="dark" disabled={!form.name || !form.email || form.password.length < 6}
                onClick={() => setStep(2)} style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
                Continue →
              </Btn>
            </div>
          )}

          {step === 2 && (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <p style={{ fontSize:14, fontWeight:500, marginBottom:4 }}>Where are you based?</p>
              {LOCATIONS.map(loc => (
                <button key={loc} onClick={() => { set('location', loc); setStep(3) }}
                  style={{
                    padding:'13px 18px', border:`1.5px solid ${form.location===loc ? 'var(--gold)' : 'var(--border)'}`,
                    borderRadius:'var(--radius)', background: form.location===loc ? '#fffdf5' : 'var(--cream)',
                    fontSize:14, textAlign:'left', cursor:'pointer', transition:'all .15s',
                  }}>
                  {loc}
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <p style={{ fontSize:14, fontWeight:500, marginBottom:4 }}>What's your main goal?</p>
              {GOALS.map(goal => (
                <button key={goal} onClick={() => set('goal', goal)}
                  style={{
                    padding:'13px 18px', border:`1.5px solid ${form.goal===goal ? 'var(--gold)' : 'var(--border)'}`,
                    borderRadius:'var(--radius)', background: form.goal===goal ? '#fffdf5' : 'var(--cream)',
                    fontSize:14, textAlign:'left', cursor:'pointer', transition:'all .15s',
                  }}>
                  {goal}
                </button>
              ))}
              {form.goal && (
                <Btn variant="dark" disabled={loading} onClick={handleSubmit}
                  style={{ width:'100%', justifyContent:'center', marginTop:8 }}>
                  {loading ? 'Creating account…' : 'Start Discovery →'}
                </Btn>
              )}
            </div>
          )}
        </Card>

        <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--ink)', fontWeight:500 }}>Log in</Link>
        </p>
      </div>
    </div>
  )
}
