import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import Editor from '@monaco-editor/react'
import {
  Braces, Check, ChevronDown, CircleHelp, Cloud, CloudOff, Code2, Command,
  Download, FileCode2, LogOut, Plus, Search, Settings2, Sparkles, Trash2,
} from 'lucide-react'
import { isCloudConfigured, supabase } from './lib/supabase'
import type { Snippet } from './lib/supabase'
import { Runner } from './components/Runner'

const starterSnippet = `// Try a small idea. Your console output will appear on the right.\n\nfunction twoSum(numbers, target) {\n  const seen = new Map();\n\n  for (let i = 0; i < numbers.length; i++) {\n    const needed = target - numbers[i];\n    if (seen.has(needed)) return [seen.get(needed), i];\n    seen.set(numbers[i], i);\n  }\n\n  return [];\n}\n\nconsole.log(twoSum([2, 7, 11, 15], 9));\nconsole.log('Ready when you are ✨');`

type SaveState = 'saved' | 'saving' | 'error' | 'demo'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(isCloudConfigured)
  const [snippets, setSnippets] = useState<Snippet[]>([
    { id: 'demo', title: 'Two Sum', code: starterSnippet, updated_at: new Date().toISOString(), user_id: 'demo' },
  ])
  const [activeId, setActiveId] = useState('demo')
  const [search, setSearch] = useState('')
  const [saveState, setSaveState] = useState<SaveState>('demo')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [authMessage, setAuthMessage] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [showSetup, setShowSetup] = useState(false)
  const titleInput = useRef<HTMLInputElement>(null)
  const saveAttempt = useRef(0)

  const activeSnippet = snippets.find((item) => item.id === activeId) ?? snippets[0]
  const visibleSnippets = useMemo(() => snippets.filter((item) => item.title.toLowerCase().includes(search.toLowerCase())), [search, snippets])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        void createSnippet()
      }
      if (event.key === '/' && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('.search-box input')?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  })

  useEffect(() => {
    const client = supabase
    if (!client) return
    let alive = true
    client.auth.getSession().then(({ data }) => {
      if (alive) {
        setSession(data.session)
        setAuthLoading(false)
      }
    })
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthLoading(false)
    })
    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const client = supabase
    if (!client || !session?.user) return
    let cancelled = false
    const load = async () => {
      const { data, error } = await client.from('snippets').select('*').order('updated_at', { ascending: false })
      if (cancelled) return
      if (error) {
        setSaveState('error')
        setAuthMessage(`Could not load your snippets: ${error.message}`)
        return
      }
      if (data.length === 0) {
        const { data: created, error: createError } = await client.from('snippets').insert({ title: 'Two Sum', code: starterSnippet, user_id: session.user.id }).select().single()
        if (cancelled) return
        if (createError) {
          setSaveState('error')
          setAuthMessage(`Could not create your first snippet: ${createError.message}`)
          return
        }
        setSnippets([created as Snippet])
        setActiveId(created.id)
      } else {
        setSnippets(data as Snippet[])
        setActiveId((current) => data.some((item) => item.id === current) ? current : data[0].id)
      }
      setSaveState('saved')
    }
    void load()
    return () => { cancelled = true }
  }, [session?.user?.id])

  useEffect(() => {
    const client = supabase
    if (!session?.user || !client || !activeSnippet || activeSnippet.id === 'demo') {
      setSaveState('demo')
      return
    }
    setSaveState('saving')
    const attempt = ++saveAttempt.current
    const timer = window.setTimeout(async () => {
      const { error } = await client.from('snippets').update({ title: activeSnippet.title, code: activeSnippet.code, updated_at: new Date().toISOString() }).eq('id', activeSnippet.id)
      if (attempt !== saveAttempt.current) return
      if (!error) {
        const updatedAt = new Date().toISOString()
        setSnippets((current) => current.map((item) => item.id === activeSnippet.id ? { ...item, updated_at: updatedAt } : item))
      }
      setSaveState(error ? 'error' : 'saved')
    }, 650)
    return () => window.clearTimeout(timer)
  }, [activeSnippet?.code, activeSnippet?.title, activeId, session?.user?.id])

  const updateActive = (changes: Partial<Pick<Snippet, 'title' | 'code'>>) => {
    if (!activeSnippet) return
    setSnippets((current) => current.map((item) => item.id === activeId ? { ...item, ...changes } : item))
  }

  const createSnippet = async () => {
    const draft = { title: 'Untitled snippet', code: '// Write your JavaScript here\n', updated_at: new Date().toISOString(), user_id: session?.user.id ?? 'demo' }
    if (session?.user && supabase) {
      setSaveState('saving')
      const { data, error } = await supabase.from('snippets').insert({ ...draft, user_id: session.user.id }).select().single()
      if (error) {
        setSaveState('error')
        setAuthMessage(`Could not create snippet: ${error.message}`)
        return
      }
      setSnippets((current) => [data as Snippet, ...current])
      setActiveId(data.id)
      setSaveState('saved')
    } else {
      const localDraft: Snippet = { ...draft, id: `demo-${Date.now()}` }
      setSnippets((current) => [localDraft, ...current])
      setActiveId(localDraft.id)
      setSaveState('demo')
    }
    window.setTimeout(() => titleInput.current?.select(), 50)
  }

  const deleteSnippet = async () => {
    if (!activeSnippet || snippets.length <= 1) return
    if (session?.user && supabase && activeSnippet.id !== 'demo') {
      const { error } = await supabase.from('snippets').delete().eq('id', activeSnippet.id)
      if (error) {
        setSaveState('error')
        setAuthMessage(`Could not delete snippet: ${error.message}`)
        return
      }
    }
    const remaining = snippets.filter((item) => item.id !== activeId)
    setSnippets(remaining)
    setActiveId(remaining[0].id)
  }

  const handleAuth = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setAuthBusy(true)
    setAuthMessage('')
    const result = authMode === 'signin'
      ? await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword })
      : await supabase.auth.signUp({ email: authEmail, password: authPassword })
    setAuthBusy(false)
    if (result.error) setAuthMessage(result.error.message)
    else if (authMode === 'signup' && !result.data.session) setAuthMessage('Check your email to confirm your account, then sign in.')
  }

  const exportSnippet = () => {
    if (!activeSnippet) return
    const blob = new Blob([activeSnippet.code], { type: 'text/javascript;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${activeSnippet.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'snippet'}.js`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (authLoading) return <div className="loading-screen"><div className="brand-mark"><Braces size={22} /></div><span>Opening your workspace…</span></div>

  if (isCloudConfigured && !session) {
    return (
      <main className="auth-screen">
        <div className="auth-card">
          <div className="auth-brand"><div className="brand-mark"><Braces size={22} /></div><span>snippet<span className="brand-period">.</span></span></div>
          <div className="auth-copy"><div className="eyebrow"><Sparkles size={13} /> YOUR PRIVATE PRACTICE SPACE</div><h1>Pick up where<br />your thinking left off.</h1><p>Your JavaScript notes, saved in your own cloud workspace.</p></div>
          <form onSubmit={handleAuth} className="auth-form">
            <label>Email<input autoComplete="email" type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required /></label>
            <label>Password<input autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'} type="password" minLength={8} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" required /></label>
            {authMessage && <p className="auth-message">{authMessage}</p>}
            <button className="auth-submit" disabled={authBusy}>{authBusy ? 'One moment…' : authMode === 'signin' ? 'Sign in' : 'Create account'}<span>↗</span></button>
          </form>
          <button className="auth-switch" onClick={() => { setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); setAuthMessage('') }}>{authMode === 'signin' ? 'New here? Create your account' : 'Already have an account? Sign in'}</button>
          <div className="auth-foot"><Cloud size={14} /> Private cloud storage · JavaScript only</div>
        </div>
        <div className="auth-visual"><div className="auth-glow" /><div className="auth-code-card"><div className="fake-code-top"><span /><span /><span /><i>two-sum.js</i></div><pre><span className="code-purple">function</span> <span className="code-blue">twoSum</span>(nums, target) {'{'}{`\n`}  <span className="code-muted">// keep the useful thought</span>{`\n`}  <span className="code-purple">const</span> seen = <span className="code-purple">new</span> Map();{`\n\n`}  <span className="code-purple">return</span> nums.find((n, i) {'{'}{`\n`}    <span className="code-purple">const</span> pair = seen.get(target - n);{`\n`}    <span className="code-purple">if</span> (pair) <span className="code-purple">return</span> [pair.index, i];{`\n`}  {'}'});{`\n`}{'}'}<span className="fake-cursor" /></pre><div className="fake-console"><div><span className="console-glyph">›</span> console.log(twoSum(nums, 9))</div><div className="fake-output"><span>↳</span> [0, 1]</div></div></div><div className="floating-note"><span className="note-dot" /> autosaved <span>just now</span></div></div>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup"><div className="brand-mark"><Braces size={19} /></div><span>snippet<span className="brand-period">.</span></span><span className="brand-divider" /><span className="brand-section">Practice workspace</span></div>
        <div className="topbar-right">
          <div className={`save-indicator save-${saveState}`}>{saveState === 'saved' ? <Check size={14} /> : saveState === 'saving' ? <span className="saving-spinner" /> : saveState === 'error' ? <CloudOff size={14} /> : <CloudOff size={14} />}<span>{saveState === 'saved' ? 'All changes saved' : saveState === 'saving' ? 'Saving…' : saveState === 'error' ? 'Save issue' : 'Demo · not saved'}</span></div>
          {session?.user && <button className="user-menu" title="Sign out" onClick={() => supabase?.auth.signOut()}><span className="avatar">{session.user.email?.[0]?.toUpperCase() ?? 'U'}</span><LogOut size={14} /></button>}
          <button className="help-button" aria-label="Setup help" title="Cloud setup help" onClick={() => setShowSetup((value) => !value)}><CircleHelp size={17} /></button>
        </div>
      </header>
      {showSetup && <div className="setup-popover"><div className="setup-title"><Cloud size={16} /> Cloud setup</div><p>Connect a Supabase project to save snippets to your account. See <code>README.md</code> for the short setup steps and database policy.</p><button onClick={() => setShowSetup(false)}>Got it</button></div>}
      {!isCloudConfigured && <div className="demo-banner"><CloudOff size={15} /><span><strong>Cloud saving isn’t connected.</strong> This is a live demo session; changes won’t survive a refresh.</span><button onClick={() => setShowSetup(true)}>Connect cloud <span>↗</span></button></div>}
      {authMessage && session && <div className="inline-alert">{authMessage}<button onClick={() => setAuthMessage('')}>Dismiss</button></div>}
      <div className="workbench">
        <aside className="sidebar">
          <div className="sidebar-top"><div className="eyebrow">YOUR LIBRARY</div><button className="new-snippet-button" onClick={() => void createSnippet()} title="New snippet"><Plus size={16} /><span>New snippet</span><kbd>⌘ N</kbd></button></div>
          <div className="search-box"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a snippet…" aria-label="Find a snippet" /><kbd>/</kbd></div>
          <div className="snippet-section-label"><span>SNIPPETS</span><span>{visibleSnippets.length.toString().padStart(2, '0')}</span></div>
          <nav className="snippet-list" aria-label="Saved snippets">
            {visibleSnippets.map((item) => <button className={`snippet-item ${item.id === activeId ? 'active' : ''}`} key={item.id} onClick={() => setActiveId(item.id)}><FileCode2 size={16} /><span className="snippet-item-copy"><span>{item.title || 'Untitled snippet'}</span><small>{item.updated_at ? new Date(item.updated_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Just now'}</small></span>{item.id === activeId && <span className="active-indicator" />}</button>)}
            {visibleSnippets.length === 0 && <div className="no-results">No snippets found.</div>}
          </nav>
          <div className="sidebar-bottom"><div className="sidebar-tip"><div className="tip-icon"><Command size={15} /></div><div><strong>Keep your flow</strong><span>Press Ctrl + Enter to run</span></div></div><div className="sidebar-account"><div className="avatar small">{session?.user.email?.[0]?.toUpperCase() ?? 'G'}</div><div className="account-copy"><strong>{session?.user.email ?? 'Guest workspace'}</strong><span>{session ? 'Private workspace' : 'Preview mode'}</span></div><Settings2 size={15} /></div></div>
        </aside>
        <section className="editor-section">
          <div className="editor-toolbar"><div className="breadcrumbs"><span>Snippets</span><span className="crumb-slash">/</span><FileCode2 size={14} /><input ref={titleInput} value={activeSnippet?.title ?? ''} onChange={(event) => updateActive({ title: event.target.value })} aria-label="Snippet title" /></div><div className="editor-tools"><span className="language-chip"><span className="js-badge">JS</span> JavaScript <ChevronDown size={12} /></span><button className="icon-button toolbar-icon" onClick={exportSnippet} title="Download as .js" aria-label="Download snippet"><Download size={15} /></button><button className="icon-button toolbar-icon danger-hover" onClick={() => void deleteSnippet()} disabled={snippets.length <= 1} title="Delete snippet" aria-label="Delete snippet"><Trash2 size={15} /></button></div></div>
          <div className="editor-surface"><Editor height="100%" language="javascript" theme="vs-dark" value={activeSnippet?.code ?? ''} onChange={(value) => updateActive({ code: value ?? '' })} options={{ automaticLayout: true, minimap: { enabled: false }, fontSize: 14, lineHeight: 23, fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace', padding: { top: 22, bottom: 18 }, scrollBeyondLastLine: false, roundedSelection: false, renderLineHighlight: 'gutter', cursorBlinking: 'smooth', tabSize: 2, wordWrap: 'on', folding: true, lineNumbersMinChars: 3, guides: { indentation: true }, overviewRulerBorder: false, scrollbar: { verticalScrollbarSize: 9, horizontalScrollbarSize: 9 }, suggest: { preview: true } }} /></div>
          <div className="editor-status"><div><span className="status-dot" /> JavaScript <span className="status-separator">·</span> UTF-8</div><div>Ln 1, Col 1 <span className="status-separator">·</span> Spaces: 2</div></div>
        </section>
        <Runner code={activeSnippet?.code ?? ''} />
      </div>
      <footer className="app-footer"><div><Code2 size={14} /><span>Made for the moments when an idea needs a quick run.</span></div><span>JavaScript <i>·</i> Browser runtime</span></footer>
    </main>
  )
}

export default App
