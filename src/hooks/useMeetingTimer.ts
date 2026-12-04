import { useCallback, useEffect, useState } from 'react'

const CHAVE = 'nfe55:cronometro'
type Estado = { acumulado: number; desde: number | null }
const ZERO: Estado = { acumulado: 0, desde: null }

function ler(): Estado {
  try {
    const v = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null')
    if (typeof v?.acumulado === 'number' && (v.desde === null || typeof v.desde === 'number')) return v
  } catch {
    /* sem armazenamento: começa do zero */
  }
  return ZERO
}

/** Cronômetro da reunião. Calcula pelo relógio, então não atrasa com a aba em segundo plano. */
export function useMeetingTimer() {
  const [estado, setEstado] = useState<Estado>(ler)
  const [, setTique] = useState(0)
  const rodando = estado.desde !== null

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify(estado))
    } catch {
      /* ignore */
    }
  }, [estado])

  useEffect(() => {
    if (!rodando) return
    const id = window.setInterval(() => setTique((n) => n + 1), 500)
    return () => window.clearInterval(id)
  }, [rodando])

  const alternar = useCallback(
    () =>
      setEstado((e) =>
        e.desde === null ? { ...e, desde: Date.now() } : { acumulado: e.acumulado + Date.now() - e.desde, desde: null },
      ),
    [],
  )
  const zerar = useCallback(() => setEstado(ZERO), [])

  const s = Math.floor((estado.acumulado + (estado.desde === null ? 0 : Date.now() - estado.desde)) / 1000)
  const tempo = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  return { tempo, rodando, alternar, zerar }
}

export type MeetingTimer = ReturnType<typeof useMeetingTimer>
