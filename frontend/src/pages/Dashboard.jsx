import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { TopNav, Btn, Badge, ConfidenceBar } from '../components/UI'
import { listSessions, getMyPassports } from '../services/api'

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [sessions, setSessions] = useState([])
  const [passports, setPassports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([listSessions(), getMyPassports()])
      .then(([s, p]) => { setSessions(s); setPassports(p) })
      .finally(() => setLoading(false))
  }, [])

  const latest = passports[0]

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'var(--cream)' }}>
      <TopNav />

      <div style={{ maxWidth:800, margin:'0 auto', padding:'40px 24px', width:'100%' }}>

        {/* Welcome */}
        <div className="fade-up" style={{ marginBottom:40 }}>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:600, marginBottom:6 }}>
            Welcome back, {user?.name} 👋
          </h1>
          <p style={{ fontSize:14, color:'var(--muted)' }}>
            {passports.length ? `You have ${passports.length} passport${passports.length>1?'s':''} generated.` : 'Start a conversation to generate your Economic Passport.'}
          </p>
        </div>

        {/* Stats row */}
        <div className="fade-up d1" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:36 }}>
          {[
            ['Sessions', sessions.length],
            ['Passports', passports.length],
            ['Skills found', latest?.skills?.length ?? '—'],
          ].map(([label, val]) => (
            <div key={label} style={{
              background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--radius)',
              padding:'20px 22px',
            }}>
              <div style={{ fontSize:28, fontFamily:"'Playfair Display',serif", fontWeight:600, color:'var(--gold)' }}>{val}</div>
              <div style={{ fontSize:12, color:'var(--muted)', marginTop:4, letterSpacing:.5 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Latest passport */}
        {latest ? (
          <div className="fade-up d2" style={{ marginBottom:36 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <h2 style={{ fontSize:16, fontWeight:500 }}>Latest passport</h2>
              <button onClick={() => nav('/passport')} style={{ fontSize:13, color:'var(--muted)', background:'none', border:'none', cursor:'pointer' }}>
                View full →
              </button>
            </div>
            <div style={{ background:'var(--ink)', borderRadius:'var(--radius-lg)', padding:'24px 28px' }}>
              <p style={{ fontSize:13, color:'rgba(250,248,243,0.55)', marginBottom:18, lineHeight:1.65 }}>{latest.summary}</p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {latest.skills?.slice(0,3).map((s,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                    <div>
                      <div style={{ fontSize:13, color:'var(--cream)', fontWeight:500 }}>{s.name}</div>
                      <div style={{ fontSize:11, color:'rgba(250,248,243,0.4)' }}>{s.description}</div>
                    </div>
                    <ConfidenceBar value={s.confidence} dark />
                  </div>
                ))}
              </div>
              {latest.skills?.length > 3 && (
                <div style={{ fontSize:12, color:'rgba(250,248,243,0.35)', marginTop:12 }}>
                  +{latest.skills.length - 3} more skills
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="fade-up d2" style={{
            marginBottom:36, background:'#fff', border:'2px dashed var(--border)',
            borderRadius:'var(--radius-lg)', padding:'40px 32px', textAlign:'center',
          }}>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, marginBottom:10 }}>No passport yet</div>
            <p style={{ fontSize:14, color:'var(--muted)', marginBottom:24, lineHeight:1.65 }}>
              Start a 5-minute conversation and we'll generate your Economic Passport.
            </p>
            <Btn variant="dark" onClick={() => nav('/chat')} style={{ margin:'0 auto' }}>
              Start Discovery →
            </Btn>
          </div>
        )}

        {/* Sessions history */}
        {sessions.length > 0 && (
          <div className="fade-up d3">
            <h2 style={{ fontSize:16, fontWeight:500, marginBottom:14 }}>Past sessions</h2>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {sessions.map(s => (
                <div key={s.id} style={{
                  background:'#fff', border:'1px solid var(--border)',
                  borderRadius:'var(--radius)', padding:'14px 18px',
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500 }}>Session #{s.id}</div>
                    <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>
                      {new Date(s.created_at).toLocaleDateString()} · {s.question_count} exchanges
                    </div>
                  </div>
                  <Badge color={s.status==='completed' ? 'sage' : 'gold'}>
                    {s.status === 'completed' ? 'Completed' : 'Active'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="fade-up d4" style={{ marginTop:32, display:'flex', gap:12 }}>
          <Btn variant="dark" onClick={() => nav('/chat')}>
            + New session
          </Btn>
          {latest && (
            <Btn variant="outline" onClick={() => nav('/passport')}>
              View passport →
            </Btn>
          )}
        </div>
      </div>
    </div>
  )
}
