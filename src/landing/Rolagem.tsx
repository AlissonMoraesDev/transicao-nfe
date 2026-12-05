import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

/** Linha no topo que mostra quanto da página já passou. */
export function Progresso() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 180, damping: 32 })
  return <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-blue-600" style={{ scaleX: x }} />
}

/**
 * Título revelado linha a linha. As palavras continuam no mesmo cabeçalho; só o atraso muda conforme a linha em que caíram.
 * Quem é observado é o cabeçalho: palavras totalmente recortadas nunca "entram na tela".
 */
export function Titulo({ como: Tag = 'h2', destaque = '', texto, className, imediato = false }: { como?: 'h1' | 'h2'; destaque?: string; texto: string; className: string; imediato?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const visto = useInView(ref, { once: true, amount: 0.3 })
  useLayoutEffect(() => {
    let topo = -1
    let linha = -1
    ref.current?.querySelectorAll<HTMLElement>('.palavra').forEach((p) => {
      if (p.offsetTop > topo + 4) linha++
      topo = p.offsetTop
      p.style.setProperty('--l', String(linha))
    })
  }, [destaque, texto])
  const palavras = (t: string, cor: string) => t.split(' ').filter(Boolean).map((p, i) => <Fragment key={`${cor}${i}`}><span className={`palavra ${cor}`}>{p}</span>{' '}</Fragment>)
  return (
    <Tag ref={ref} className={`${className} ${imediato || visto ? 'revela' : 'espera'}`}>
      {palavras(destaque, 'text-blue-700')}
      {palavras(texto, '')}
    </Tag>
  )
}

/** Etapas ligadas por uma linha que se desenha conforme a rolagem. */
export function Metodo({ passos }: { passos: { icon: LucideIcon; nome: string; texto: string }[] }) {
  const lista = useRef<HTMLDivElement>(null)
  const reduzido = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: lista, offset: ['start 85%', 'end 60%'] })
  // Só guarda quantas etapas acenderam: o React redesenha quatro vezes, não a cada quadro de rolagem
  const [acesas, setAcesas] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setAcesas(passos.filter((_, i) => v >= (i / passos.length) * 0.95 + 0.02).length))
  const deriva = useTransform(scrollYProgress, [0, 1], [reduzido ? 0 : 28, reduzido ? 0 : -12])
  return (
    <div ref={lista} className="relative mt-12">
      <div aria-hidden className="absolute bottom-28 left-7 top-6 w-1 rounded-full bg-slate-200 lg:bottom-auto lg:left-6 lg:right-[calc(25%-2.5rem)] lg:top-[1.625rem] lg:h-1 lg:w-auto">
        <motion.div className="h-full w-full origin-top rounded-full bg-blue-600 lg:hidden" style={{ scaleY: reduzido ? 1 : scrollYProgress }} />
        <motion.div className="hidden h-full w-full origin-left rounded-full bg-blue-600 lg:block" style={{ scaleX: reduzido ? 1 : scrollYProgress }} />
      </div>
      <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-4">
        {passos.map((p, i) => {
          const ativo = reduzido || i < acesas
          return (
            <li key={p.nome} className="flex gap-4 lg:block">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border transition-[background-color,border-color,color,transform] duration-500 ${ativo ? 'scale-110 border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                <p.icon aria-hidden className="h-6 w-6" />
              </span>
              <div className={`flex-1 rounded-2xl border bg-white p-5 transition-[border-color,box-shadow] duration-500 lg:mt-6 lg:min-h-44 ${ativo ? 'border-blue-300 shadow-lg shadow-blue-600/10' : 'border-slate-200'}`}>
                <motion.span aria-hidden style={{ y: deriva }} className="num block text-7xl font-extrabold leading-none tracking-[-0.04em] text-slate-500 lg:text-8xl">0{i + 1}</motion.span>
                <h3 className="mt-4 text-xl font-bold leading-snug">{p.nome}</h3>
                <p className="mt-2 text-sm text-slate-600">{p.texto}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
