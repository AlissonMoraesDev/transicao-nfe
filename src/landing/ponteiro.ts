/**
 * Brilho nos cartões (.holofote) e atração leve nos botões (.ima).
 * Um só ouvinte para a página, uma escrita por quadro; nada roda no toque nem com movimento reduzido.
 */
export function ligarPonteiro() {
  const pode = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  if (!pode.matches) return () => {}
  let quadro = 0
  let ultimo: PointerEvent | null = null
  let preso: HTMLElement | null = null
  const soltar = () => {
    preso?.style.removeProperty('translate')
    preso = null
  }
  const aplicar = () => {
    quadro = 0
    const alvo = ultimo?.target
    if (!ultimo || !(alvo instanceof Element)) return
    const cartao = alvo.closest<HTMLElement>('.holofote')
    if (cartao) {
      const r = cartao.getBoundingClientRect()
      cartao.style.setProperty('--mouse-x', `${ultimo.clientX - r.left}px`)
      cartao.style.setProperty('--mouse-y', `${ultimo.clientY - r.top}px`)
    }
    const botao = alvo.closest<HTMLElement>('.ima')
    if (botao !== preso) soltar()
    if (botao) {
      preso = botao
      const r = botao.getBoundingClientRect()
      const puxar = (d: number, meio: number) => Math.max(-6, Math.min(6, (d / meio) * 6)).toFixed(1)
      botao.style.translate = `${puxar(ultimo.clientX - r.left - r.width / 2, r.width / 2)}px ${puxar(ultimo.clientY - r.top - r.height / 2, r.height / 2)}px`
    }
  }
  const mover = (e: PointerEvent) => {
    ultimo = e
    quadro ||= requestAnimationFrame(aplicar)
  }
  document.addEventListener('pointermove', mover, { passive: true })
  document.documentElement.addEventListener('pointerleave', soltar)
  return () => {
    cancelAnimationFrame(quadro)
    soltar()
    document.removeEventListener('pointermove', mover)
    document.documentElement.removeEventListener('pointerleave', soltar)
  }
}
