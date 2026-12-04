import { useEffect, useState } from 'react'

/** Estado salvo no navegador do visitante (com fallback silencioso se o storage estiver bloqueado). */
export function usePersistentState<T>(key: string, initial: T) {
  const kind = typeof initial
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (!raw) return initial
      const parsed: unknown = JSON.parse(raw)
      // Dado corrompido ou de outro formato: volta ao padrão em vez de quebrar a tela.
      const ok = kind === 'object' ? parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) : typeof parsed === kind
      return ok ? (parsed as T) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage indisponível */
    }
  }, [key, value])

  return [value, setValue] as const
}
