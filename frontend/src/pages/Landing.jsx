import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { TopNav, Btn } from '../components/UI'

export default function Landing() {
  const nav = useNavigate()
  const { user } = useAuth()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{
        background: 'var(--ink)', flex: 1,
        display: 'flex', flexDirection: 'column',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* decorative rings */}
        {[600, 400, 240].map((s, i) => (
          <div key={i} style={{
            position:'absolute', width: s, height: s, borderRadius:'50%',
            border:`1px solid rgba(201,168,76,${0.06 + i * 0.04})`,
            top: -s * 0.4, right: -s * 0.3, pointerEvents:'none',
          }} />
        ))}

        <TopNav dark />

        <div style={{
          flex: 1, display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center',
          textAlign:'center', padding:'60px 24px', position:'relative', zIndex:1,
        }}>
          <div className="fade-up" style={{
            display:'inline-block', fontSize:11, letterSpacing:2,
            textTransform:'uppercase', color:'var(--gold)',
            border:'1px solid rgba(201,168,76,0.35)', padding:'6px 18px',
            borderRadius:20, marginBottom:28,
          }}>
            AI-Powered Economic Mobility
          </div>

          <h1 className="fade-up d1" style={{
            fontFamily:"'Playfair Display', serif",
            fontSize:'clamp(36px,6vw,68px)', fontWeight:700,
            lineHeight:1.1, color:'var(--cream)',
            maxWidth:640, marginBottom:20,
          }}>
            Your skills are worth<br />
            more than you <em style={{ color:'var(--gold)', fontStyle:'normal' }}>know</em>
          </h1>

          <p className="fade-up d2" style={{
            fontSize:17, color:'rgba(250,248,243,0.6)',
            maxWidth:480, lineHeight:1.75, marginBottom:40, fontWeight:300,
          }}>
            SkillBridge discovers the hidden economic value in your everyday life — and connects you to real income opportunities, anywhere on Earth.
          </p>

          <div className="fade-up d3" style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center' }}>
            <Btn variant="primary" onClick={() => nav(user ? '/dashboard' : '/register')} style={{ padding:'15px 36px', fontSize:15 }}>
              {user ? 'Go to Dashboard →' : 'Discover My Skills →'}
            </Btn>
            {!user && (
              <Btn variant="ghost" onClick={() => nav('/login')} style={{ padding:'15px 28px', fontSize:15 }}>
                Log in
              </Btn>
            )}
          </div>

          {/* Stats */}
          <div className="fade-up d4" style={{
            display:'flex', gap:48, marginTop:64, paddingTop:48,
            borderTop:'1px solid rgba(250,248,243,0.08)',
            justifyContent:'center', flexWrap:'wrap',
          }}>
            {[['127+','Skills mapped'],['34','Languages'],['2,400+','Opportunities']].map(([n, l]) => (
              <div key={l} style={{ textAlign:'center' }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:30, color:'var(--gold)', fontWeight:600 }}>{n}</div>
                <div style={{ fontSize:11, color:'rgba(250,248,243,0.4)', letterSpacing:1, textTransform:'uppercase', marginTop:4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How it works */}
      <div style={{ background:'var(--cream2)', padding:'80px 24px' }}>
        <div style={{ maxWidth:720, margin:'0 auto', textAlign:'center' }}>
          <div style={{ fontSize:11, letterSpacing:2, textTransform:'uppercase', color:'var(--gold)', marginBottom:16 }}>How it works</div>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:32, fontWeight:600, marginBottom:48 }}>
            Three conversations. One passport.
          </h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:24 }}>
            {[
              ['01', 'Tell your story', 'We ask simple questions about your daily life — no forms, no CVs.'],
              ['02', 'AI discovers skills', 'Our engine finds the economic value hidden in your answers.'],
              ['03', 'Get your Passport', 'A verified skill profile + matched income opportunities.'],
            ].map(([n, t, d]) => (
              <div key={n} style={{ textAlign:'left', background:'#fff', padding:'28px 24px', borderRadius:'var(--radius-lg)', border:'1px solid var(--border)' }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:'var(--gold)', fontWeight:600, marginBottom:12 }}>{n}</div>
                <div style={{ fontSize:15, fontWeight:500, marginBottom:8 }}>{t}</div>
                <div style={{ fontSize:13, color:'var(--muted)', lineHeight:1.65 }}>{d}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:48 }}>
            <Btn variant="dark" onClick={() => nav(user ? '/dashboard' : '/register')} style={{ padding:'14px 36px', fontSize:14 }}>
              Start for free →
            </Btn>
          </div>
        </div>
      </div>
    </div>
  )
}