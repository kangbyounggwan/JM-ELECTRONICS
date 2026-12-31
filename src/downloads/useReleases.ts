import { useEffect, useState } from 'react'
import { fetchPublished, maxBytes, minBytes, releasePaths, versionOf } from './catalog.mjs'

export interface Release {
  version: string
  date: string
  size: number
  sha256: string
  notes: { ko: string[], en: string[] }
}

function valid(item: Release) {
  return typeof item?.version === 'string'
    && !!item.version && versionOf(releasePaths(item.version).filename) === item.version
    && Number.isSafeInteger(item.size) && item.size >= minBytes && item.size <= maxBytes
    && Number.isFinite(Date.parse(item.date)) && /^[0-9a-f]{64}$/.test(item.sha256)
    && [item.notes?.ko, item.notes?.en].every(lines => Array.isArray(lines) && lines.every(line => typeof line === 'string'))
}

async function requestCatalog(): Promise<Release[]> {
  try {
    const response = await fetch('/api/releases', {
      credentials: 'omit', signal: AbortSignal.timeout(5500),
    })
    if (!response.ok) throw new Error('Unavailable')
    const items: Release[] = await response.json()
    if (!Array.isArray(items) || !items.every(valid)) throw new Error('Invalid response')
    return items
  } catch {
    // Direct read covers an unavailable function or an exhausted shared GitHub quota.
    // A successful empty feed is authoritative, including after a release is withdrawn.
    return fetchPublished(AbortSignal.timeout(5000))
  }
}

let pending: Promise<Release[]> | undefined
type State = { status: 'loading' | 'error' | 'ready', items: Release[] }

export function useReleases() {
  const [state, setState] = useState<State>({ status: 'loading', items: [] })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    pending ??= requestCatalog().finally(() => { pending = undefined })
    pending.then(
      items => { if (active) setState({ status: 'ready', items }) },
      () => { if (active) setState({ status: 'error', items: [] }) },
    )
    return () => { active = false }
  }, [revision])
  function retry() {
    setState({ status: 'loading', items: [] })
    setRevision(n => n + 1)
  }
  return { ...state, retry }
}

export function releaseDate(date: string, lang: 'ko' | 'en') {
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    timeZone: 'Asia/Seoul', year: 'numeric', day: 'numeric', month: lang === 'ko' ? 'numeric' : 'short',
  }).format(new Date(date))
}
