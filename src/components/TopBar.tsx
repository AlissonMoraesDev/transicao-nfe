import { AnimatePresence, motion } from 'framer-motion'
import { FileText, Maximize2, Receipt } from 'lucide-react'
import { useRef } from 'react'
import { SLIDES } from './slides/registry'

type Props = {
  index: number
  total: number
  presenting: boolean
  onTogglePresent: () => void
  onToqueTriplo: () => void
}

const DOC_TONE = {
  danger: 'border-red-500/50 bg-red-500/15 text-red-200',
  warn: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  ok: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
} as const

export function TopBar({ index, total, presenting, onTogglePresent, onToqueTriplo }: Props) {
  // Três toques no cabeçalho (fora dos botões) em até 600 ms: acesso discreto ao Modo Consultor
  const toques = useRef<number[]>([])
  const contarToque = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    const agora = e.timeStamp
    toques.current = [...toques.current.filter((t) => agora - t < 600), agora]
    if (toques.current.length < 3) return
    toques.current = []
    onToqueTriplo()
  }
  const pct = ((index + 1) / total) * 100
  const doc = SLIDES[index].doc
  return (
    <header className="cabecalho-fixo fixed inset-x-0 top-0 z-40 touch-manipulation select-none" onClick={contarToque}>
      {/* Barra de progresso */}
      <div className="h-1 w-full overflow-hidden bg-slate-800/60">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-tech to-ok"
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
              <Receipt className="h-4 w-4 text-ink" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-white">NF-e 55 e faturamento por órgão</p>
              <p className="num truncate text-xs text-slate-400">
                Etapa {index + 1} de {total} · {SLIDES[index].titulo}
              </p>
            </div>
          </div>
          <button
            onClick={onTogglePresent}
            className="btn-ghost min-w-11 shrink-0 !px-3 !py-2 text-xs"
            title="Modo Apresentação Tela Cheia (tecla F)"
          >
            <Maximize2 className="h-4 w-4" />
            <span className="hidden sm:inline">Apresentar em tela cheia</span>
            <kbd className="hidden rounded border border-slate-700 px-1.5 text-xs text-slate-400 md:inline">F</kbd>
          </button>
        </div>
      )}
    </header>
  )
}
