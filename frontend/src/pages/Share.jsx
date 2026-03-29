import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSharedPassport } from '../services/api'
import { Logo, Badge, ConfidenceBar, Btn } from '../components/UI'

const TYPE_COLOR = { local:'sage', remote:'blue', business:'gold' }
const TYPE_LABEL = { local:'Local', remote:'Remote', business:'Business' }

export default function Share() {
  const { token } = useParams()
  const nav = useNavigate()
  const [passport, setPassport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getSharedPassport(token)
      .then(setPassport)
      .catch(() => setError('Passport not found or link has expired.'))
  }, [token])

  if (error) return (
    <div style={{ minHeight:'100vh', background:'var(--ink)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:24 }}>
      <Logo dark />
      <p style={{ color:'rgba(250,248,243,0.55)', fontSize:14 }}>{error}</p>
      <Btn variant="primary" onClick={() => nav('/')}>Go home</Btn>
    </div>
  )

  if (!passport) return (
    <div style={{ minHeight:'100vh', background:'var(--ink)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ color:'var(--gold)', fontSize:14 }}>Loading…</div>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', background:'var(--ink)', display:'flex', flexDirection:'column' }}>
      <div style={{ padding:'20px 32px', borderBottom:'1px solid rgba(250,248,243,0.08)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <Logo dark />
        <Btn variant="primary" onClick={() => nav('/register')} style={{ padding:'9px 20px', fontSize:13 }}>
          Get your own passport →
        </Btn>
      </div>

      <div style={{ maxWidth:640, margin:'0 auto', padding:'48px 24px', width:'100%' }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ fontSize:11, letterSpacing:2, textTransform:'uppercase', color:'var(--gold)', marginBottom:14 }}>
            Economic Passport
          </div>
          <div style={{
            width:72, height:72, borderRadius:'50%', background:'var(--gold)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:26, color:'var(--ink)',
            margin:'0 auto 18px',
          }}>
            {passport.user_name?.[0]?.toUpperCase() || '?'}
          </div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, color:'var(--cream)', fontWeight:600, marginBottom:10 }}>
            {passport.user_name}'s Economic Passport
          </h1>
          <p style={{ fontSize:13, color:'rgba(250,248,243,0.5)', lineHeight:1.7, maxWidth:440, margin:'0 auto' }}>
            {passport.summary}
          </p>
        </div>

        <div style={{ fontSize:11, letterSpacing:2, textTransform:'uppercase', color:'var(--gold)', marginBottom:14 }}>Verified skills</div>
        <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:32 }}>
          {passport.skills?.map((s, i) => (
            <div key={i} style={{
              background:'rgba(250,248,243,0.04)', border:'1px solid rgba(250,248,243,0.08)',
              borderRadius:'var(--radius)', padding:'15px 18px',
              display:'flex', justifyContent:'space-between', alignItems:'center', gap:12,
            }}>
              <div>
                <div style={{ fontSize:14, color:'var(--cream)', fontWeight:500 }}>{s.name}</div>
                <div style={{ fontSize:12, color:'rgba(250,248,243,0.45)', marginTop:2 }}>{s.description}</div>
              </div>
              <ConfidenceBar value={s.confidence} dark />
            </div>
          ))}
        </div>

        <div style={{ fontSize:11, letterSpacing:2, textTransform:'uppercase', color:'var(--gold)', marginBottom:14 }}>Opportunities</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:10, marginBottom:40 }}>
          {passport.opportunities?.map((o, i) => (
            <div key={i} style={{
              background:'rgba(250,248,243,0.04)', border:'1px solid rgba(250,248,243,0.08)',
              borderRadius:'var(--radius)', padding:'14px 16px',
            }}>
              <div style={{ fontSize:13, color:'var(--cream)', fontWeight:500, marginBottom:4 }}>{o.title}</div>
              <div style={{ fontSize:12, color:'var(--gold)', marginBottom:8 }}>{o.income}</div>
              <Badge color={TYPE_COLOR[o.type]||'gold'}>{TYPE_LABEL[o.type]||o.type}</Badge>
            </div>
          ))}
        </div>

        <div style={{ textAlign:'center', padding:'28px 24px', background:'rgba(201,168,76,0.06)', borderRadius:'var(--radius-lg)', border:'1px solid rgba(201,168,76,0.15)' }}>
          <p style={{ fontSize:14, color:'rgba(250,248,243,0.7)', marginBottom:16, lineHeight:1.7 }}>
            Discover your own hidden skills and economic opportunities with SkillBridge AI — free.
          </p>
          <Btn variant="primary" onClick={() => nav('/register')} style={{ margin:'0 auto' }}>
            Get my Economic Passport →
          </Btn>
        </div>
      </div>
    </div>
  )
}
