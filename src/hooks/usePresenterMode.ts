import { useCallback, useEffect, useState } from 'react'

export type EstadoConsultor = 'fechado' | 'aberto' | 'minimizado'

const AVISO = 'nfe55:aviso-consultor'

/** Modo Consultor: abre por tecla P, toque triplo no cabeçalho ou ?presenter=true. */
export function usePresenterMode({ bloqueado, onAviso }: { bloqueado: boolean; onAviso: () => void }) {
  const [estado, setEstado] = useState<EstadoConsultor>(() =>
    new URLSearchParams(window.location.search).get('presenter') === 'true' ? 'aberto' : 'fechado',
  )
  const alternar = useCallback(() => setEstado((e) => (e === 'aberto' ? 'fechado' : 'aberto')), [])
  const abrir = useCallback(() => setEstado('aberto'), [])
  const minimizar = useCallback(() => setEstado('minimizado'), [])
  const fechar = useCallback(() => setEstado('fechado'), [])

  // Esc fecha só o painel. Na fase de captura, para não encerrar junto o modo apresentação.
  useEffect(() => {
    if (estado !== 'aberto' || bloqueado) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setEstado('fechado')
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [estado, bloqueado])

  // Lembrete discreto, uma vez por sessão, só em computador
  useEffect(() => {
    if (estado !== 'fechado' || !window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return
    const id = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem(AVISO)) return
        sessionStorage.setItem(AVISO, '1')
      } catch {
        return
      }
      onAviso()
    }, 1200)
    return () => window.clearTimeout(id)
  }, [estado, onAviso])

  return { estado, alternar, abrir, minimizar, fechar }
}
