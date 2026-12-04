import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Modo "Apresentação Tela Cheia".
 * - Tenta a Fullscreen API do navegador (projetor / TV).
 * - Se o navegador bloquear (iframe, iOS Safari), cai para um modo imersivo em CSS,
 *   que esconde toda a interface auxiliar e amplia o conteúdo.
 * - Detecta inatividade para esconder Dock e cursor durante a fala do apresentador.
 */
export function usePresentation() {
  const [presenting, setPresenting] = useState(false)
  const [nativeFs, setNativeFs] = useState(false)
  const [idle, setIdle] = useState(false)
  const idleTimer = useRef<number>()

  const enter = useCallback(async () => {
    setPresenting(true)
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>
    }
    try {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' })
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
    } catch {
      /* Fallback: modo imersivo CSS continua ativo */
    }
  }, [])

  const exit = useCallback(async () => {
    setPresenting(false)
    const d = document as Document & { webkitExitFullscreen?: () => Promise<void> }
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (d.webkitExitFullscreen) await d.webkitExitFullscreen()
    } catch {
      /* ignore */
    }
  }, [])

  const toggle = useCallback(() => (presenting ? exit() : enter()), [presenting, enter, exit])

  // Sincroniza quando o usuário sai com Esc/F11 nativo
  useEffect(() => {
    const onChange = () => {
      const active = Boolean(document.fullscreenElement)
      setNativeFs(active)
      if (!active) setPresenting(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // Esc no modo imersivo (quando não há fullscreen nativo para capturar)
  useEffect(() => {
    if (!presenting || nativeFs) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPresenting(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [presenting, nativeFs])

  // Inatividade (esconde Dock e cursor)
  useEffect(() => {
    if (!presenting) {
      setIdle(false)
      return
    }
    const wake = () => {
      setIdle(false)
      window.clearTimeout(idleTimer.current)
      idleTimer.current = window.setTimeout(() => setIdle(true), 2800)
    }
    wake()
    const evs = ['mousemove', 'pointerdown', 'keydown', 'touchstart', 'wheel'] as const
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }))
    return () => {
      window.clearTimeout(idleTimer.current)
      evs.forEach((e) => window.removeEventListener(e, wake))
    }
  }, [presenting])

  return { presenting, nativeFs, idle, enter, exit, toggle }
}
