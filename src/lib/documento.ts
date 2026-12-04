import { flushSync } from 'react-dom'

export const DURACAO_VOO = 900

export const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type DocComTransicao = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }

export const temTransicao = () => Boolean((document as DocComTransicao).startViewTransition) && !semMovimento()

/** Aplica a mudança com View Transition quando há suporte: o elemento .documento se transforma no seguinte. */
export function transformar(mudar: () => void) {
  const d = document as DocComTransicao
  if (!temTransicao() || !d.startViewTransition) return mudar()
  const raiz = document.documentElement
  raiz.classList.add('transformando')
  const t = d.startViewTransition(() => flushSync(mudar))
  const fim = () => raiz.classList.remove('transformando')
  t.ready.catch(() => {})
  t.finished.then(fim, fim)
}

/** Etiqueta que sai da NF-e e pousa na fatura, em arco. Devolve a função que a remove. */
export function voar(de: Element, para: Element, texto: string) {
  const a = de.getBoundingClientRect()
  const b = para.getBoundingClientRect()
  const el = document.createElement('div')
  el.className = 'etiqueta-voo'
  el.setAttribute('aria-hidden', 'true')
  el.textContent = texto
  document.body.appendChild(el)
  if (!el.animate) {
    el.remove()
    return () => {}
  }
  const centro = (r: DOMRect) => [r.left + r.width / 2 - el.offsetWidth / 2, r.top + r.height / 2 - el.offsetHeight / 2]
  const [x0, y0] = centro(a)
  const [x1, y1] = centro(b)
  const quadros = Array.from({ length: 21 }, (_, i) => {
    const p = i / 20
    const e = 1 - Math.pow(1 - p, 3)
    const x = x0 + (x1 - x0) * e
    const y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 90
    return {
      transform: `translate(${x}px, ${y}px) scale(${1 + Math.sin(Math.PI * p) * 0.12 - p * 0.15})`,
      opacity: p > 0.9 ? (1 - p) * 10 : 1,
    }
  })
  el.animate(quadros, { duration: DURACAO_VOO, fill: 'both' })
  return () => el.remove()
}
