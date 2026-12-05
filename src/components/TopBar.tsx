import { AnimatePresence, motion } from 'framer-motion'
import { Cpu, FileText, Maximize2, Receipt } from 'lucide-react'
import { useRef } from 'react'
import { DATABIT } from '../data/content'
import { SLIDES } from './slides/registry'

type Props = {
  index: number
  total: number
  presenting: boolean
  onTogglePresent: () => void
  onToqueTriplo: () => void
}

const DOC_TONE = {
  danger: 'border-rose-300 bg-rose-100 text-rose-800',
  warn: 'border-amber-300 bg-amber-100 text-amber-800',
  ok: 'border-emerald-300 bg-emerald-100 text-emerald-800',
} as const

export function TopBar({ index, total, presenting, onTogglePresent, onToqueTriplo }: Props) {
  // Três toques no cabeçalho (fora dos botões) em até 600 ms: acesso discreto ao Modo Consultor
  const toques = useRef<number[]>([])
  const contarToque = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    const agora = e.timeStamp
    toques.current = [...toques.current.filter((t) => agora - t < 600), agora]
    if (toques.current.length < 3) return
    toques.current = []
    onToqueTriplo()
  }
  const pct = ((index + 1) / total) * 100
  const doc = SLIDES[index].doc
  return (
    <header className="cabecalho-fixo fixed inset-x-0 top-0 z-40 touch-manipulation select-none border-b border-slate-200/80 bg-white/90 backdrop-blur-xl" onClick={contarToque}>
      {/* Barra de progresso */}
      <div className="h-1 w-full overflow-hidden bg-slate-200/70">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-blue-600 to-emerald-500"
          initial={false}
          animate={{ scaleX: pct / 100 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </div>

      {/* O documento fiscal viaja pela barra: cupom → ordem → NF-e 55 → fatura.
          O trilho anda pct% da tela e a etiqueta volta pct% da própria largura: só transform, sempre visível. */}
      <div className="pointer-events-none relative h-7 overflow-hidden" aria-hidden>
        <motion.div
          className="absolute inset-x-0 top-1.5"
          initial={false}
          animate={{ x: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 110, damping: 20 }}
        >
          <motion.div className="w-fit" initial={false} animate={{ x: `-${pct}%` }} transition={{ type: 'spring', stiffness: 110, damping: 20 }}>
          <div
            className={`flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold transition-colors duration-500 ${DOC_TONE[doc.tone]}`}
          >
            <FileText className="h-3 w-3 shrink-0" />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={doc.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="whitespace-nowrap"
              >
                {doc.label}
              </motion.span>
            </AnimatePresence>
          </div>
          </motion.div>
        </motion.div>
      </div>

      {!presenting && (
        <div className="titulo-topo mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pb-3 pt-1 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-tech to-ok">
              <Receipt className="h-4 w-4 text-white" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-slate-900">
                <span className="md:hidden">DataBIT · </span>NF-e 55 e faturamento B2B
              </p>
              <p className="num truncate text-xs text-slate-500">
                Etapa {index + 1} de {total} · {SLIDES[index].titulo}
              </p>
            </div>
          </div>
          <a
            href={DATABIT.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto hidden min-h-11 shrink-0 items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-800 hover:bg-blue-100 md:inline-flex"
          >
            <Cpu aria-hidden className="h-4 w-4 shrink-0 text-blue-600" />
            {DATABIT.nome} • Soluções Digitais
          </a>
          <button
            onClick={onTogglePresent}
            className="btn-ghost min-w-11 shrink-0 !px-3 !py-2 text-xs"
            title="Modo Apresentação Tela Cheia (tecla F)"
          >
            <Maximize2 className="h-4 w-4" />
            <span className="hidden sm:inline">Apresentar em tela cheia</span>
            <kbd className="hidden rounded border border-slate-300 px-1.5 text-xs text-slate-500 md:inline">F</kbd>
          </button>
        </div>
      )}
    </header>
  )
}
