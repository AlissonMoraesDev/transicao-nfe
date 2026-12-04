import { useRef } from 'react'

/**
 * Superfície viva no computador: halo que segue o ponteiro nos cartões, puxão magnético
 * no botão principal e parallax do número de fundo. Só escreve variáveis CSS; nada re-renderiza.
 */
export function useSuperficie() {
  const botao = useRef<HTMLElement | null>(null)
  const ativo = () => window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  const soltar = () => {
    botao.current?.style.removeProperty('translate')
    botao.current = null
  }
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse' || !ativo()) return
      const raiz = e.currentTarget
      raiz.style.setProperty('--px', String(e.clientX / window.innerWidth - 0.5))
      raiz.style.setProperty('--py', String(e.clientY / window.innerHeight - 0.5))
      const alvo = e.target as HTMLElement
      const cartao = alvo.closest<HTMLElement>('.glass, .aura')
      if (cartao) {
        const r = cartao.getBoundingClientRect()
        cartao.style.setProperty('--mx', `${e.clientX - r.left}px`)
        cartao.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      const b = alvo.closest<HTMLElement>('.btn-primary')
      if (b !== botao.current) soltar()
      if (b) {
        const r = b.getBoundingClientRect()
        botao.current = b
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.08}px ${(e.clientY - r.top - r.height / 2) * 0.18}px`
      }
    },
    onPointerLeave: soltar,
  }
}
