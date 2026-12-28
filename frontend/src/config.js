// Dev  : empty base URL uses Vite proxy (/api -> http://localhost:8000)
// Prod : Render backend (set via VITE_API_URL env var on Vercel, or fallback to nayadisha URL)
const BACKEND_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'https://nayadisha.onrender.com')

export async function apiFetch(path, options = {}) {
  const url = `${BACKEND_URL}${path}`
  const res  = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  })
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}
