import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/* ── Logo ───────────────────────────────────── */
export function Logo({ dark = false }) {
  return (
    <span style={{
      fontFamily: "'Playfair Display', serif",
      fontSize: 20,
      fontWeight: 600,
      color: dark ? 'var(--cream)' : 'var(--ink)',
      letterSpacing: '-0.3px',
    }}>
      Skill<span style={{ color: 'var(--gold)' }}>Bridge</span>
    </span>
  )
}

/* ── Button ─────────────────────────────────── */
export function Btn({ children, variant = 'primary', onClick, disabled, style = {}, type = 'button' }) {
  const base = {
    padding: '13px 28px',
    borderRadius: 50,
    fontSize: 14,
    fontWeight: 500,
    border: 'none',
    transition: 'all .2s',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.45 : 1,
  }
  const variants = {
    primary:   { background: 'var(--gold)', color: 'var(--ink)' },
    dark:      { background: 'var(--ink)', color: 'var(--cream)' },
    ghost:     { background: 'transparent', color: 'var(--cream)', border: '1px solid rgba(250,248,243,0.2)' },
    outline:   { background: 'transparent', color: 'var(--ink)', border: '1.5px solid var(--border)' },
    danger:    { background: 'var(--coral)', color: '#fff' },
  }
  return (
    <button type={type} onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  )
}

/* ── Input ──────────────────────────────────── */
export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 400 }}>{label}</label>}
      <input
        {...props}
        style={{
          padding: '12px 16px',
          border: `1.5px solid ${error ? 'var(--coral)' : 'var(--border)'}`,
          borderRadius: 'var(--radius)',
          fontSize: 14,
          background: 'var(--cream)',
          color: 'var(--ink)',
          outline: 'none',
          transition: 'border-color .2s',
          width: '100%',
          ...props.style,
        }}
        onFocus={e => e.target.style.borderColor = error ? 'var(--coral)' : 'var(--gold)'}
        onBlur={e  => e.target.style.borderColor = error ? 'var(--coral)' : 'var(--border)'}
      />
      {error && <span style={{ fontSize: 12, color: 'var(--coral)' }}>{error}</span>}
    </div>
  )
}

/* ── Card ───────────────────────────────────── */
export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '36px 40px',
      boxShadow: '0 4px 40px rgba(26,26,46,0.06)',
      ...style,
    }}>
      {children}
    </div>
  )
}

/* ── TopNav ─────────────────────────────────── */
export function TopNav({ dark = false }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()

  const fg = dark ? 'var(--cream)' : 'var(--ink)'
  const border = dark ? 'rgba(250,248,243,0.08)' : 'var(--border)'

  return (
    <nav style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '18px 32px',
      borderBottom: `1px solid ${border}`,
      flexShrink: 0,
    }}>
      <Logo dark={dark} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {user ? (
          <>
            <button onClick={() => nav('/dashboard')} style={{ background:'none', border:'none', fontSize:13, color:'var(--muted)', cursor:'pointer' }}>Dashboard</button>
            <button onClick={() => { logout(); nav('/') }} style={{ background:'none', border:'none', fontSize:13, color:'var(--muted)', cursor:'pointer' }}>Log out</button>
          </>
        ) : (
          <>
            <button onClick={() => nav('/login')} style={{ background:'none', border:'none', fontSize:13, color: fg, cursor:'pointer', opacity:.7 }}>Log in</button>
            <Btn variant="primary" onClick={() => nav('/register')} style={{ padding:'9px 20px', fontSize:13 }}>Get started</Btn>
          </>
        )}
      </div>
    </nav>
  )
}

/* ── Badge ──────────────────────────────────── */
export function Badge({ children, color = 'gold' }) {
  const colors = {
    gold:  { bg: '#fffbf0', text: '#7a6020', border: 'rgba(201,168,76,0.3)' },
    sage:  { bg: '#eef6f3', text: '#2e6b5e', border: 'rgba(74,124,111,0.25)' },
    coral: { bg: '#fdf2ef', text: '#a03525', border: 'rgba(212,97,74,0.25)' },
    blue:  { bg: '#eef3fb', text: '#2a5098', border: 'rgba(42,80,152,0.2)' },
  }
  const c = colors[color] || colors.gold
  return (
    <span style={{
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 500,
      letterSpacing: '0.3px',
      background: c.bg,
      color: c.text,
      border: `1px solid ${c.border}`,
    }}>
      {children}
    </span>
  )
}

/* ── ConfidenceBar ──────────────────────────── */
export function ConfidenceBar({ value, dark = false }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: dark ? 'rgba(250,248,243,0.4)' : 'var(--muted)', textAlign:'right', marginBottom: 3 }}>
        {Math.round(value * 100)}%
      </div>
      <div style={{ height: 4, background: dark ? 'rgba(255,255,255,0.1)' : 'var(--border)', borderRadius: 2, overflow: 'hidden', width: 72 }}>
        <div style={{ height: '100%', width: `${value * 100}%`, background: 'var(--gold)', borderRadius: 2 }} />
      </div>
    </div>
  )
}

/* ── Spinner ─────────────────────────────────── */
export function Spinner({ size = 20, color = 'var(--gold)' }) {
  return (
    <div style={{
      width: size, height: size,
      border: `2px solid rgba(0,0,0,0.06)`,
      borderTop: `2px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  )
}

// inject spin keyframe once
if (!document.getElementById('spin-kf')) {
  const s = document.createElement('style')
  s.id = 'spin-kf'
  s.textContent = '@keyframes spin { to { transform: rotate(360deg) } }'
  document.head.appendChild(s)
}