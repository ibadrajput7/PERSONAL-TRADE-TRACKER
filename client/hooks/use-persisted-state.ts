'use client'

import { useCallback, useEffect, useState } from 'react'
import { onStorageSync, readStorage, writeStorage } from '@/lib/storage'

export function usePersistedState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(initial)
  const [hydrated, setHydrated] = useState(false)

  const reload = useCallback(() => {
    setState(readStorage(key, initial))
    setHydrated(true)
  }, [key, initial])

  useEffect(() => {
    reload()
    return onStorageSync(reload)
  }, [reload])

  const setPersisted = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === 'function' ? (value as (p: T) => T)(prev) : value
        writeStorage(key, next)
        return next
      })
    },
    [key]
  )

  return { state, setState: setPersisted, hydrated }
}
