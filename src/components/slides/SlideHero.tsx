import { motion } from 'framer-motion'
import { ArrowRight, ClipboardCheck, FileCheck2, Layers3, Maximize2, MoveHorizontal, Pointer } from 'lucide-react'
import { rise, stagger } from '../ui'
import { DATABIT, VIGENCIA } from '../../data/content'
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities'
import type { SlideProps } from './registry'

const PILARES = [
  {
    icon: ClipboardCheck,
    titulo: 'Pedido ou requisição',
    texto: 'O cliente autoriza antes: itens, limite, quem recebe e o centro de custo.',
    tone: 'from-amber-100 text-amber-700 ring-amber-300',
  },
  {
    icon: FileCheck2,
    titulo: 'NF-e 55 na saída',
    texto: 'Cada venda sai em NF-e modelo 55 no CNPJ do cliente, sem cupom para converter depois.',
    tone: 'from-emerald-100 text-emerald-700 ring-emerald-300',
  },
  {
    icon: Layers3,
    titulo: 'Fatura consolidada',
    texto: 'No fechamento, uma cobrança por cliente e centro de custo reúne as NF-es do período.',
    tone: 'from-blue-100 text-blue-700 ring-blue-300',
  },
]

function diasAte(d: Date) {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  return Math.ceil((d.getTime() - hoje.getTime()) / 86_400_000)
}

export default function SlideHero({ next, onPresent, presenting }: SlideProps) {
  const { touch } = useDeviceCapabilities()
  const dias = diasAte(VIGENCIA)
  const contagem =
    dias > 1 ? `Faltam ${dias} dias` : dias === 1 ? 'Falta 1 dia' : dias === 0 ? 'Entra em vigor hoje' : 'Regra em vigor'

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="py-4">
      <motion.p variants={rise} className="mb-3 text-sm text-slate-600">
        Material Técnico Oficial •{' '}
        <a href={DATABIT.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline underline-offset-4">
          {DATABIT.nome}
        </a>
      </motion.p>
      <motion.div variants={rise} className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 sm:px-4 sm:text-base">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full [animation-iteration-count:4] bg-amber-400 opacity-0" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
          </span>
          Regra Fiscal • Vigência: 14 de dezembro de 2026
        </span>
        <span className="num text-xl font-bold text-slate-900 sm:text-2xl">{contagem}</span>
      </motion.div>

      <motion.h1
        variants={rise}
        className="mt-7 text-[clamp(1.875rem,9vw,2.25rem)] font-extrabold !leading-[1.05] !tracking-[-0.03em] [text-wrap:balance] sm:text-5xl lg:text-6xl"
      >
        Fim da <span className="whitespace-nowrap">NF-e</span> sobre cupom:{' '}
        <span className="text-emerald-600">como controlar e faturar clientes PJ e órgãos públicos sem riscos.</span>
      </motion.h1>

      <motion.p variants={rise} className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-600 sm:text-xl">
        Pelos Ajustes SINIEF 32/2025 e 29/2026, a partir de 14/12/2026 a NF-e de saída não pode referenciar NFC-e (salvo a complementar). Veja como estruturar o fluxo digital e trocar o acúmulo de cupons por um faturamento seguro e organizado.
      </motion.p>

      <motion.div variants={rise} className="mt-7 flex flex-wrap items-center gap-3">
        <motion.button
          onClick={next}
          className="btn-primary relative !px-6 !py-3.5 text-base"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          Iniciar apresentação
          <ArrowRight className="h-5 w-5" />
        </motion.button>
        {!presenting && (
          <button onClick={onPresent} className="btn-ghost !px-5 !py-3.5 text-base">
            <Maximize2 className="h-5 w-5" /> Apresentar em tela cheia
          </button>
        )}
        {touch ? (
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Pointer aria-hidden className="h-4 w-4 shrink-0" />
            <MoveHorizontal aria-hidden className="h-4 w-4 shrink-0" />
            Toque nas laterais ou deslize para navegar
          </p>
        ) : (
          <p className="text-sm text-slate-500">
            Use as setas <kbd>←</kbd> <kbd>→</kbd> do teclado para navegar
          </p>
        )}
      </motion.div>

      <motion.div variants={stagger} className="mt-8 grid gap-4 md:grid-cols-3">
        {PILARES.map((p, i) => (
          <motion.article
            key={p.titulo}
            variants={rise}
            className="aura relative rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className={`mb-4 inline-grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br to-transparent ring-1 ${p.tone}`}>
              <p.icon className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold">{p.titulo}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{p.texto}</p>
            {i < PILARES.length - 1 && (
              <ArrowRight aria-hidden className="absolute -right-[18px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-slate-500 md:block" />
            )}
          </motion.article>
        ))}
      </motion.div>
    </motion.div>
  )
}
