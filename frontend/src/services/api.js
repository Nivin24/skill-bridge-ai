const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

function getToken() {
  return localStorage.getItem('sb_token')
}

async function request(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

// ── Auth ──────────────────────────────────────
export async function register(data) {
  const res = await request('/users/register', { method: 'POST', body: JSON.stringify(data) })
  localStorage.setItem('sb_token', res.access_token)
  return res
}

export async function login(email, password) {
  const res = await request('/users/login', { method: 'POST', body: JSON.stringify({ email, password }) })
  localStorage.setItem('sb_token', res.access_token)
  return res
}

export function logout() {
  localStorage.removeItem('sb_token')
}

export async function getMe() {
  return request('/users/me')
}

export async function updateProfile(data) {
  return request('/users/me', { method: 'PATCH', body: JSON.stringify(data) })
}

// ── Sessions ──────────────────────────────────
export async function createSession() {
  return request('/sessions/', { method: 'POST' })
}

export async function listSessions() {
  return request('/sessions/')
}

export async function getMessages(sessionId) {
  return request(`/sessions/${sessionId}/messages`)
}

// ── Chat (sync fallback) ──────────────────────
export async function sendMessage(sessionId, content) {
  return request('/chat/send-sync', {
    method: 'POST',
    body: JSON.stringify({ session_id: sessionId, content }),
  })
}

// ── Chat (SSE streaming) ──────────────────────
export function streamMessage(sessionId, content, onChunk, onDone, onError) {
  const token = getToken()
  const ctrl = new AbortController()

  fetch(`${BASE}/chat/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ session_id: sessionId, content }),
    signal: ctrl.signal,
  }).then(async (res) => {
    if (!res.ok) { onError('Request failed'); return }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.chunk) onChunk(data.chunk)
          if (data.done) onDone(data)
          if (data.error) onError(data.error)
        } catch {}
      }
    }
  }).catch((err) => {
    if (err.name !== 'AbortError') onError(err.message)
  })

  return () => ctrl.abort()
}

// ── Passport ──────────────────────────────────
export async function generatePassport(sessionId) {
  return request(`/passport/generate/${sessionId}`, { method: 'POST' })
}

export async function getMyPassports() {
  return request('/passport/me')
}

export async function getSharedPassport(token) {
  return request(`/passport/share/${token}`)
}

// ── Opportunities ─────────────────────────────
export async function getRecommended(skills = '') {
  return request(`/opportunities/recommended?skills=${encodeURIComponent(skills)}`)
}