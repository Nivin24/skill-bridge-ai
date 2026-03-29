import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Logo, Btn, Badge, ConfidenceBar } from '../components/UI'
import { getMyPassports } from '../services/api'

const TYPE_COLOR = { local: 'sage', remote: 'blue', business: 'gold' }
const TYPE_LABEL = { local: 'Local', remote: 'Remote', business: 'Business' }

export default function Passport() {
  const { state } = useLocation()
  const { user } = useAuth()
  const nav = useNavigate()
  const [passport, setPassport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Priority 1: React Router state
    if (state?.passport) {
      setPassport(state.passport)
      setLoading(false)
      return
    }
    // Priority 2: sessionStorage backup (survives hot reload)
    const cached = sessionStorage.getItem('sb_passport')
    if (cached) {
      try {
        setPassport(JSON.parse(cached))
        setLoading(false)
        return
      } catch {}
    }
    // Priority 3: fetch from API
    getMyPassports()
      .then(list => {
        if (list.length) setPassport(list[0])
        else nav('/chat')
      })
      .catch(() => nav('/chat'))
      .finally(() => setLoading(false))
  }, [])

  function copyShareLink() {
    if (!passport?.share_token) return
    const url = `${window.location.origin}/share/${passport.share_token}`
    navigator.clipboard.writeText(url)
    alert('Share link copied!')
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: 'var(--gold)', fontSize: 14 }}>Loading your passport…</div>
    </div>
  )

  if (!passport) return null

  const initial = user?.name?.[0]?.toUpperCase() || '?'
  const name = user?.name || 'You'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ink)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(250,248,243,0.08)' }}>
        <Logo dark />
        <div style={{ fontSize: 12, color: 'rgba(250,248,243,0.35)', letterSpacing: 1 }}>ECONOMIC PASSPORT</div>
        <Btn variant="ghost" onClick={() => nav('/dashboard')} style={{ padding: '8px 18px', fontSize: 13 }}>Dashboard</Btn>
      </div>

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px 64px', width: '100%' }}>
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 30, color: 'var(--ink)', margin: '0 auto 20px', border: '3px solid rgba(201,168,76,0.25)' }}>{initial}</div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: 'var(--cream)', fontWeight: 600, marginBottom: 10 }}>{name}'s Economic Passport</h1>
          <p style={{ fontSize: 14, color: 'rgba(250,248,243,0.5)', lineHeight: 1.7, maxWidth: 480, margin: '0 auto' }}>{passport.summary}</p>
        </div>

        <div className="fade-up d1">
          <div style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 16 }}>Verified skills</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {passport.skills?.map((skill, i) => (
              <div key={i} style={{ background: 'rgba(250,248,243,0.04)', border: '1px solid rgba(250,248,243,0.08)', borderRadius: 'var(--radius)', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: 'var(--cream)', fontWeight: 500, marginBottom: 3 }}>{skill.name}</div>
                  <div style={{ fontSize: 12, color: 'rgba(250,248,243,0.45)' }}>{skill.description}</div>
                </div>
                <ConfidenceBar value={skill.confidence} dark />
              </div>
            ))}
          </div>
        </div>

        <div className="fade-up d2" style={{ marginTop: 36 }}>
          <div style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 16 }}>Matched opportunities</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 10 }}>
            {passport.opportunities?.map((opp, i) => (
              <div key={i} style={{ background: 'rgba(250,248,243,0.04)', border: '1px solid rgba(250,248,243,0.08)', borderRadius: 'var(--radius)', padding: '16px 18px', cursor: 'pointer', transition: 'all .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,168,76,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(250,248,243,0.04)'}>
                <div style={{ fontSize: 14, color: 'var(--cream)', fontWeight: 500, marginBottom: 5 }}>{opp.title}</div>
                <div style={{ fontSize: 12, color: 'var(--gold)', marginBottom: 10 }}>{opp.income}</div>
                <Badge color={TYPE_COLOR[opp.type] || 'gold'}>{TYPE_LABEL[opp.type] || opp.type}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="fade-up d3" style={{ display: 'flex', gap: 12, marginTop: 40, flexWrap: 'wrap' }}>
          <Btn variant="primary" onClick={copyShareLink} style={{ flex: 1, minWidth: 140, justifyContent: 'center' }}>Share Passport</Btn>
          <Btn variant="ghost" onClick={() => { sessionStorage.removeItem('sb_passport'); nav('/chat') }} style={{ flex: 1, minWidth: 140, justifyContent: 'center' }}>New Session</Btn>
          <Btn variant="ghost" onClick={() => nav('/dashboard')} style={{ flex: 1, minWidth: 140, justifyContent: 'center' }}>Dashboard</Btn>
        </div>
      </div>
    </div>
  )
}