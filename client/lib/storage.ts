const SYNC_EVENT = 'fx-data-changed'

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
    window.dispatchEvent(new Event(SYNC_EVENT))
  } catch {
    /* ignore quota errors */
  }
}

export function removeStorage(key: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(key)
    window.dispatchEvent(new Event(SYNC_EVENT))
  } catch {
    /* ignore */
  }
}

export function onStorageSync(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined
  const handler = () => listener()
  window.addEventListener(SYNC_EVENT, handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener(SYNC_EVENT, handler)
    window.removeEventListener('storage', handler)
  }
}
