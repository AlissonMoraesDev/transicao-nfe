import { useEffect, useState } from 'react'

/** Media query reativa: acompanha rotação do aparelho, janela redimensionada e mouse conectado ao tablet. */
function useMediaQuery(query: string) {
  const [ok, setOk] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setOk(mq.matches)
    onChange()
    // Safari antigo só conhece addListener
    if (mq.addEventListener) mq.addEventListener('change', onChange)
    else mq.addListener(onChange)
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange)
      else mq.removeListener(onChange)
    }
  }, [query])
  return ok
}

export function useDeviceCapabilities() {
  return {
    /** Ponteiro principal é o dedo (celular e tablet) */
    touch: useMediaQuery('(pointer: coarse)'),
    /** Largura de celular */
    mobile: useMediaQuery('(max-width: 767px)'),
    /** Cabe uma gaveta lateral ao lado do conteúdo */
    largo: useMediaQuery('(min-width: 1024px)'),
  }
}
