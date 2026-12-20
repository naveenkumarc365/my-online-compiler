import { useCallback, useEffect, useRef, useState } from 'react'
import { CircleStop, Play, RotateCcw, Terminal } from 'lucide-react'

type LogEntry = { id: number; level: string; text: string; time: string }
type RunMessage = { source: 'snippet-runner'; id: number; kind: string; level?: string; text?: string }

const runnerDocument = `<!doctype html>
<meta charset="utf-8">
<script>
const describe = (value) => {
  if (typeof value === 'string') return value;
  if (typeof value === 'undefined') return 'undefined';
  if (typeof value === 'bigint') return value.toString() + 'n';
  if (value instanceof Error) return value.name + ': ' + value.message;
  try {
    const seen = new WeakSet();
    return JSON.stringify(value, (_, item) => {
      if (typeof item === 'bigint') return item.toString() + 'n';
      if (item && typeof item === 'object') {
        if (seen.has(item)) return '[Circular]';
        seen.add(item);
      }
      return item;
    }, 2) ?? String(value);
  } catch { return String(value); }
};
addEventListener('message', async (event) => {
  if (event.source !== parent || event.data?.type !== 'run-snippet') return;
  const { id, code } = event.data;
  const send = (kind, detail = {}) => parent.postMessage({ source: 'snippet-runner', id, kind, ...detail }, '*');
  const sandboxConsole = {};
  for (const level of ['log', 'info', 'warn', 'error', 'debug', 'table']) {
    sandboxConsole[level] = (...values) => send('log', { level, text: values.map(describe).join(' ') });
  }
  try {
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    const value = await new AsyncFunction('console', code)(sandboxConsole);
    if (typeof value !== 'undefined') send('result', { text: describe(value) });
  } catch (error) {
    send('log', { level: 'error', text: describe(error) });
  }
  send('done');
});
</script>`

export function Runner({ code }: { code: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const runTimer = useRef<number | undefined>(undefined)
  const [entries, setEntries] = useState<LogEntry[]>([])
  const [runnerKey, setRunnerKey] = useState(0)
  const [runRequest, setRunRequest] = useState<{ id: number; code: string } | null>(null)
  const [runningId, setRunningId] = useState<number | null>(null)
  const nextEntryId = useRef(0)
  const runRef = useRef<() => void>(() => undefined)

  const append = useCallback((level: string, text: string) => {
    const id = nextEntryId.current + 1
    nextEntryId.current = id
    setEntries((items) => [...items, { id, level, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }])
  }, [])

  useEffect(() => {
    const receive = (event: MessageEvent<RunMessage>) => {
      if (event.source !== iframeRef.current?.contentWindow || event.data?.source !== 'snippet-runner') return
      if (event.data.id !== runRequest?.id) return
      if (event.data.kind === 'log' && event.data.text !== undefined) append(event.data.level ?? 'log', event.data.text)
      if (event.data.kind === 'result' && event.data.text !== undefined) append('result', event.data.text)
      if (event.data.kind === 'done') {
        window.clearTimeout(runTimer.current)
        setRunningId(null)
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [append, runRequest])

  const onFrameLoad = () => {
    if (!runRequest) return
    iframeRef.current?.contentWindow?.postMessage({ type: 'run-snippet', id: runRequest.id, code: runRequest.code }, '*')
  }

  const run = () => {
    const id = (runRequest?.id ?? 0) + 1
    setEntries([])
    setRunningId(id)
    setRunRequest({ id, code })
    setRunnerKey((value) => value + 1)
    window.clearTimeout(runTimer.current)
    runTimer.current = window.setTimeout(() => {
      setEntries((current) => [...current, { id: Date.now(), level: 'error', text: 'Execution stopped after 5 seconds.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }])
      setRunningId(null)
      setRunRequest(null)
      setRunnerKey((value) => value + 1)
    }, 5000)
  }
  runRef.current = run

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        runRef.current()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const clear = () => setEntries([])

  return (
    <section className="output-panel" aria-label="JavaScript output">
      <div className="panel-heading output-heading">
        <div className="panel-label"><Terminal size={15} /><span>Console</span><span className="entry-count">{entries.length}</span></div>
        <div className="output-actions">
          <button className="icon-button" title="Clear console" aria-label="Clear console" onClick={clear}><RotateCcw size={14} /></button>
          <button className="run-button" onClick={run} disabled={runningId !== null}>
            {runningId !== null ? <><CircleStop size={14} /> Running</> : <><Play size={14} fill="currentColor" /> Run</>}
          </button>
        </div>
      </div>
      <div className="console-body" aria-live="polite">
        {entries.length === 0 ? (
          <div className="console-empty"><span className="prompt-mark">›</span><span>Run your code to see the output here.</span><kbd>Ctrl ↵</kbd></div>
        ) : entries.map((entry) => (
          <div className={`console-line level-${entry.level}`} key={entry.id}>
            <span className="console-glyph">{entry.level === 'error' ? '×' : entry.level === 'warn' ? '!' : entry.level === 'result' ? '↳' : '›'}</span>
            <pre>{entry.text}</pre>
            <time>{entry.time}</time>
          </div>
        ))}
      </div>
      <iframe key={runnerKey} ref={iframeRef} className="runner-frame" title="Isolated JavaScript runner" sandbox="allow-scripts" srcDoc={runnerDocument} onLoad={onFrameLoad} />
      <div className="console-footer"><span className="runtime-dot" /> Browser JavaScript <span className="footer-separator">·</span> isolated run</div>
    </section>
  )
}
