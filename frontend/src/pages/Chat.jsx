import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Spinner } from '../components/UI'
import { createSession, streamMessage, generatePassport } from '../services/api'

const MAX_Q = 5

const CHIPS_BY_STAGE = {
  0: ['I cook and manage the house', 'I work in a shop or business', 'I farm or do outdoor work', 'I work from home'],
  1: ['Yes, people ask me for help often', 'I help neighbours with cooking', 'I manage money for others', 'I repair and fix things'],
  2: ['I track expenses in a notebook', 'I manage budgets for my family', 'I negotiate with vendors', 'I handle payments'],
  3: ['I know traditional recipes', 'I have farming knowledge', 'I do skilled crafts or handiwork', 'I am trusted for advice'],
}

export default function Chat() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [questionCount, setQuestionCount] = useState(0)
  const [generatingPassport, setGeneratingPassport] = useState(false)
  const [passportError, setPassportError] = useState('')
  const [stage, setStage] = useState('Listening')
  const [showChips, setShowChips] = useState(true)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)
  const sessionIdRef = useRef(null)  // keep stable ref for async callbacks

  useEffect(() => {
    initSession()
    return () => abortRef.current?.()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function initSession() {
    try {
      const { session_id } = await createSession()
      setSessionId(session_id)
      sessionIdRef.current = session_id
      const greeting = `Hello ${user.name}! I'm so glad you're here.\n\nI'm going to ask you a few simple questions about your everyday life — there are no wrong answers.\n\nLet's start: What does a typical day look like for you?`
      setMessages([{ role: 'assistant', content: greeting, id: 0 }])
    } catch {
      setMessages([{ role: 'assistant', content: "Couldn't start session. Please refresh.", id: 0 }])
    }
  }

  async function doGeneratePassport(sid) {
    setGeneratingPassport(true)
    setPassportError('')
    setStage('Generating passport…')
    try {
      const passport = await generatePassport(sid)
      // Store in sessionStorage as backup in case state is lost
      sessionStorage.setItem('sb_passport', JSON.stringify(passport))
      nav('/passport', { state: { passport } })
    } catch (err) {
      console.error('Passport generation failed:', err)
      setPassportError('Failed to generate passport. Tap retry.')
      setGeneratingPassport(false)
      setStage('Ready')
    }
  }

  async function send(text) {
    if (!text.trim() || streaming || !sessionIdRef.current) return
    setShowChips(false)
    setPassportError('')
    setInput('')

    const userMsg = { role: 'user', content: text, id: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setStreaming(true)

    const aiMsgId = Date.now() + 1
    setMessages(prev => [...prev, { role: 'assistant', content: '', id: aiMsgId, streaming: true }])

    const newCount = questionCount + 1
    setQuestionCount(newCount)

    if (newCount === 2) setStage('Detecting skills')
    if (newCount === 3) setStage('Building profile')
    if (newCount >= MAX_Q - 1) setStage('Almost done')

    let fullText = ''

    abortRef.current = streamMessage(
      sessionIdRef.current,
      text,
      (chunk) => {
        fullText += chunk
        setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, content: fullText } : m))
      },
      async (data) => {
        setStreaming(false)
        setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, streaming: false } : m))
        const serverCount = data.question_count ?? newCount
        if (serverCount >= MAX_Q) {
          await doGeneratePassport(sessionIdRef.current)
        } else {
          setShowChips(true)
        }
      },
      (err) => {
        setStreaming(false)
        console.error('Stream error:', err)
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId
            ? { ...m, content: 'Sorry, something went wrong. Please try again.', streaming: false }
            : m
        ))
        setShowChips(true)
      }
    )
  }

  const chipSet = CHIPS_BY_STAGE[Math.min(questionCount, 3)] || []

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--cream)' }}>
      {/* Header */}
      <div style={{ background: 'var(--ink)', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 16, color: 'var(--ink)', flexShrink: 0 }}>S</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, color: 'var(--cream)', fontWeight: 500 }}>SkillBridge AI</div>
          <div style={{ fontSize: 12, color: 'rgba(250,248,243,0.45)', marginTop: 1 }}>Skill Discovery Conversation</div>
        </div>
        <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--gold)', border: '1px solid rgba(201,168,76,0.35)', padding: '4px 12px', borderRadius: 20 }}>{stage}</div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 2, background: 'rgba(26,26,46,0.06)', flexShrink: 0 }}>
        <div style={{ height: '100%', background: 'var(--gold)', borderRadius: 2, width: `${Math.min((questionCount / MAX_Q) * 100, 100)}%`, transition: 'width .5s ease' }} />
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {messages.map((msg) => (
          <div key={msg.id} className="fade-up" style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 500, background: msg.role === 'assistant' ? 'var(--gold)' : 'var(--ink)', color: msg.role === 'assistant' ? 'var(--ink)' : 'var(--cream)', fontFamily: msg.role === 'assistant' ? "'Playfair Display',serif" : 'inherit', fontSize: msg.role === 'assistant' ? 13 : 11 }}>
              {msg.role === 'assistant' ? 'S' : user.name[0].toUpperCase()}
            </div>
            <div style={{ padding: '12px 16px', borderRadius: msg.role === 'assistant' ? '18px 18px 18px 4px' : '18px 18px 4px 18px', background: msg.role === 'assistant' ? '#fff' : 'var(--ink)', border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none', color: msg.role === 'assistant' ? 'var(--ink)' : 'var(--cream)', fontSize: 14, lineHeight: 1.7, maxWidth: '72%', whiteSpace: 'pre-wrap' }}>
              {msg.content}
              {msg.streaming && !msg.content && (
                <span style={{ display: 'flex', gap: 4 }}>
                  {[0, 1, 2].map(i => <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--muted)', display: 'inline-block', animation: `pulse 1.2s infinite ${i * 0.2}s` }} />)}
                </span>
              )}
            </div>
          </div>
        ))}

        {questionCount === 2 && !streaming && (
          <div className="fade-up" style={{ marginLeft: 42, background: '#fffbf0', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 10, padding: '9px 13px', fontSize: 12, color: '#7a6020', display: 'flex', gap: 8, alignItems: 'center', maxWidth: 340 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
            Detecting skill patterns from your answers…
          </div>
        )}
        {questionCount === 3 && !streaming && (
          <div className="fade-up" style={{ marginLeft: 42, background: '#fffbf0', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 10, padding: '9px 13px', fontSize: 12, color: '#7a6020', display: 'flex', gap: 8, alignItems: 'center', maxWidth: 340 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
            Building your economic profile…
          </div>
        )}

        {showChips && !streaming && questionCount < MAX_Q && (
          <div className="fade-up" style={{ marginLeft: 42, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {chipSet.map(chip => (
              <button key={chip} onClick={() => send(chip)} style={{ padding: '7px 14px', border: '1.5px solid var(--border)', borderRadius: 20, fontSize: 13, cursor: 'pointer', background: '#fff', color: 'var(--ink)', transition: 'all .15s' }}
                onMouseEnter={e => { e.target.style.borderColor = 'var(--gold)'; e.target.style.background = '#fffdf5' }}
                onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.background = '#fff' }}>
                {chip}
              </button>
            ))}
          </div>
        )}

        {generatingPassport && (
          <div className="fade-up" style={{ display: 'flex', gap: 12, alignItems: 'center', marginLeft: 42, padding: '14px 18px', background: '#fffbf0', borderRadius: 12, border: '1px solid rgba(201,168,76,0.3)', maxWidth: 320 }}>
            <Spinner size={18} />
            <span style={{ fontSize: 13, color: '#7a6020' }}>Generating your Economic Passport…</span>
          </div>
        )}

        {passportError && (
          <div className="fade-up" style={{ marginLeft: 42, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--coral)' }}>{passportError}</span>
            <button onClick={() => doGeneratePassport(sessionIdRef.current)} style={{ fontSize: 13, padding: '6px 14px', border: '1px solid var(--coral)', borderRadius: 20, background: 'none', color: 'var(--coral)', cursor: 'pointer' }}>
              Retry
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '14px 16px', background: '#fff', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px' }}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
          placeholder={streaming ? 'Listening…' : 'Type your answer…'}
          disabled={streaming || generatingPassport}
          rows={1}
          style={{ flex: 1, border: '1.5px solid var(--border)', borderRadius: 24, padding: '11px 16px', fontSize: 14, outline: 'none', resize: 'none', maxHeight: 120, color: 'var(--ink)', background: 'var(--cream)', transition: 'border-color .2s', lineHeight: 1.5 }}
          onFocus={e => e.target.style.borderColor = 'var(--gold)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <button onClick={() => send(input)} disabled={!input.trim() || streaming || generatingPassport}
          style={{ width: 44, height: 44, borderRadius: '50%', background: input.trim() ? 'var(--ink)' : 'var(--border)', border: 'none', cursor: input.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background .2s', flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={input.trim() ? 'var(--cream)' : 'var(--muted)'}><path d="M2 21l21-9L2 3v7l15 2-15 2z" /></svg>
        </button>
      </div>
    </div>
  )
}