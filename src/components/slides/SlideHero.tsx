import { motion } from 'framer-motion'
import { ArrowRight, ClipboardCheck, FileCheck2, Layers3, Maximize2, MoveHorizontal, Pointer } from 'lucide-react'
import { rise, stagger } from '../ui'
import { VIGENCIA } from '../../data/content'
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities'
import type { SlideProps } from './registry'

const PILARES = [
  {
    icon: ClipboardCheck,
    titulo: 'Ordem de fornecimento',
    texto: 'O órgão autoriza antes: o que comprar, quanto, quem retira e qual empenho.',
    tone: 'from-amber-500/20 text-amber-300 ring-amber-500/30',
  },
  {
    icon: FileCheck2,
    titulo: 'NF-e 55 no ato',
    texto: 'Cada venda sai em NF-e modelo 55 no CNPJ do órgão, sem cupom para converter depois.',
    tone: 'from-emerald-500/20 text-emerald-300 ring-emerald-500/30',
  },
  {
    icon: Layers3,
    titulo: 'Fatura por órgão',
    texto: 'No fechamento, cada órgão recebe sua cobrança com a relação das NF-es, pronta para liquidação.',
    tone: 'from-sky-500/20 text-sky-300 ring-sky-500/30',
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
      <motion.div variants={rise} className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-200 sm:px-4 sm:text-base">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full [animation-iteration-count:4] bg-amber-400 opacity-0" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
          </span>
          Regra Fiscal • Vigência: 14 de dezembro de 2026
        </span>
        <span className="num text-xl font-bold text-white sm:text-2xl">{contagem}</span>
      </motion.div>

      <motion.h1
        variants={rise}
        className="mt-7 text-[clamp(2rem,10.2vw,2.5rem)] font-extrabold !leading-[1.06] [text-wrap:balance] sm:text-6xl lg:text-[4.25rem]"
      >
        Faturamento por órgão:{' '}
        <span className="text-emerald-400">
          como organizar as vendas e emitir a <span className="whitespace-nowrap">NF-e</span> dentro da lei.
        </span>
      </motion.h1>

      <motion.p variants={rise} className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-300 sm:text-xl">
        A partir de 14/12/2026, NF-e de saída não pode referenciar NFC-e (salvo a complementar). Veja como a operação era feita e como passa a ser.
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
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Pointer aria-hidden className="h-4 w-4 shrink-0" />
            <MoveHorizontal aria-hidden className="h-4 w-4 shrink-0" />
            Toque nas laterais ou deslize para navegar
          </p>
        ) : (
          <p className="text-sm text-slate-400">
            Use as setas <kbd>←</kbd> <kbd>→</kbd> do teclado para navegar
          </p>
        )}
      </motion.div>

      <motion.div variants={stagger} className="mt-8 grid gap-4 md:grid-cols-3">
        {PILARES.map((p, i) => (
          <motion.article
            key={p.titulo}
            variants={rise}
            className="relative rounded-2xl border border-slate-800 bg-slate-900/40 p-5"
          >
            <div className={`mb-4 inline-grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br to-transparent ring-1 ${p.tone}`}>
              <p.icon className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold">{p.titulo}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.texto}</p>
            {i < PILARES.length - 1 && (
              <ArrowRight aria-hidden className="absolute -right-[18px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-slate-500 md:block" />
            )}
          </motion.article>
        ))}
      </motion.div>
    </motion.div>
  )
}
