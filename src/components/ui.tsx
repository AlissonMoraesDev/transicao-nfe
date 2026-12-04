import { motion, useReducedMotion, type Variants } from 'framer-motion'

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

export const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

/** Título da etapa: a máscara sobe como uma folha saindo da impressora, uma vez por etapa. */
const tituloReveal: Variants = {
  hidden: { clipPath: 'inset(0 0 100% 0)', y: 16 },
  show: {
    clipPath: 'inset(-0.15em 0 -0.15em 0)',
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
}

export function SlideHeader({ titulo, sub }: { titulo: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <motion.div variants={stagger} className="cabecalho mb-7 max-w-3xl">
      <motion.h2
        variants={tituloReveal}
        className="break-words text-[1.75rem] font-extrabold !leading-[1.08] !tracking-[-0.03em] sm:text-5xl lg:text-[3.5rem]"
      >
        {titulo}
      </motion.h2>
      {sub && (
        <motion.p variants={rise} className="mt-4 max-w-[62ch] text-base leading-relaxed text-slate-600 sm:text-lg">
          {sub}
        </motion.p>
      )}
    </motion.div>
  )
}

/**
 * Linha com partículas que mostram o documento indo de uma etapa à outra.
 * Roda duas voltas (menos de 5 s) e repousa; com movimento reduzido, já nasce em repouso.
 */
export function FlowConnector({
  tone,
  vertical = false,
  blocked = false,
}: {
  tone: 'danger' | 'ok'
  vertical?: boolean
  blocked?: boolean
}) {
  const parado = useReducedMotion()
  const color = tone === 'danger' ? '#F43F5E' : '#059669'
  const fim = blocked ? '48%' : '100%'
  const eixo = vertical ? 'y' : 'x'
  // O trilho ocupa a linha inteira: transladar o trilho em % percorre a linha só com transform.
  const trilho = 'pointer-events-none absolute inset-0'
  const ponto = `absolute h-2 w-2 rounded-full ${vertical ? '-left-[3.5px] -top-1' : '-left-1 -top-[3.5px]'}`
  const cor = { background: color, boxShadow: `0 2px 8px ${color}66` }
  return (
    <div
      className={`relative ${vertical ? 'mx-auto h-10 w-px' : 'h-px w-full'}`}
      style={{ background: `linear-gradient(${vertical ? '180deg' : '90deg'}, ${color}22, ${color}88, ${color}22)` }}
      aria-hidden
    >
      {!parado &&
        [0, 0.5, 1].map((d) => (
          <motion.span
            key={d}
            className={trilho}
            initial={{ [eixo]: '0%', opacity: 0 }}
            animate={{ [eixo]: ['0%', fim], opacity: [0, 1, 0] }}
            transition={{ duration: 1.8, delay: d, repeat: 1, ease: 'easeInOut' }}
          >
            <span className={ponto} style={cor} />
          </motion.span>
        ))}
      {/* Posição de repouso: onde o documento parou (no meio, se bloqueado) */}
      <motion.span
        className={trilho}
        style={{ [eixo]: fim }}
        initial={{ opacity: parado ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: parado ? 0 : 4.4, duration: 0.3 }}
      >
        <span className={ponto} style={cor} />
      </motion.span>
    </div>
  )
}
