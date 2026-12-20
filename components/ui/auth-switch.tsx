import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'

const fields = [
  { id:'username',label:'Username',type:'text', path:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0' },
  { id:'email',label:'Email',type:'email', path:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 2 10 6 10-6' },
  { id:'password',label:'Password',type:'password', path:'M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Zm2 0V7a4 4 0 1 1 8 0v4' },
]

export default function AuthSwitch() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [moving, setMoving] = useState<'signup' | 'signin' | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(timer => window.clearTimeout(timer)), [])
  const switchMs = 520
  function switchMode() {
    if (moving) return
    const target = !isSignUp
    if (matchMedia('(prefers-reduced-motion: reduce), (max-width: 620px)').matches) {
      setIsSignUp(target)
      return
    }
    setMoving(target ? 'signup' : 'signin')
    timers.current = [
      window.setTimeout(() => setIsSignUp(target), switchMs / 2),
      window.setTimeout(() => { setMoving(null); timers.current = [] }, switchMs),
    ]
  }
  return (
    <div className="node-auth" data-mode={isSignUp ? 'signup' : 'signin'} data-motion={moving ?? undefined}>
      <div className="node-auth-card">
        <div className="node-auth-curve" aria-hidden="true" />
        <div className="node-auth-invite">
          <h2>{isSignUp ? 'Already a member?' : 'New here?'}</h2>
          <p>{isSignUp ? 'Head back to sign in.' : 'Learn, visualize, and practice DSA in one workspace.'}</p>
          <button type="button" onClick={switchMode} aria-disabled={moving !== null} aria-controls="node-auth-form">
            {isSignUp ? 'Sign in' : 'Sign up'}
          </button>
        </div>
        <div className="node-auth-form" id="node-auth-form">
          <h1 id="node-login-title" aria-live="polite">{isSignUp ? 'Sign up' : 'Sign in'}</h1>
          <form onSubmit={event => event.preventDefault()} aria-describedby="node-auth-status">
            <fieldset disabled aria-label="Account fields unavailable">
              {fields.filter(field => isSignUp || field.id !== 'username').map(field => (
                <label className="node-auth-input" key={field.id}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={field.path} /></svg>
                  <span className="node-login-sr">{field.label}</span>
                  <input type={field.type} placeholder={field.label} autoComplete="off" />
                </label>
              ))}
              <button className="node-auth-submit" type="submit">{isSignUp ? 'Create account' : 'Login'}</button>
            </fieldset>
          </form>
        </div>
      </div>
      <div className="node-auth-footer">
        <p id="node-auth-status">Account sign-in isn’t enabled yet.</p>
        <div><a href="/home">Continue as guest <span aria-hidden="true">↗</span></a></div>
      </div>
    </div>
  )
}

export function mountAuthSwitch(host: HTMLElement) {
  createRoot(host).render(<AuthSwitch />)
}
