import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react'
import { SLIDES } from './slides/registry'

type Props = {
  index: number
  go: (i: number) => void
  prev: () => void
  next: () => void
  presenting: boolean
  onTogglePresent: () => void
  visible: boolean
}

export function Dock({ index, go, prev, next, presenting, onTogglePresent, visible }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Navegação da apresentação"
          initial={{ opacity: 0, y: 24, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 24, x: '-50%' }}
          transition={{ duration: 0.3 }}
          className="glass fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex items-center gap-0.5 !rounded-2xl p-1 sm:gap-1 sm:p-1.5 shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)]"
        >
          <DockBtn label="Anterior (←)" onClick={prev} disabled={index === 0}>
            <ChevronLeft className="h-5 w-5" />
          </DockBtn>

          <div className="mx-1 hidden h-6 w-px bg-slate-800 sm:block" />

          {SLIDES.map((s, i) => {
            const Icon = s.icon
            const active = i === index
            return (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-current={active ? 'step' : undefined}
                className="group relative grid h-11 w-[min(2.75rem,calc((100vw-1.5rem)/8))] place-items-center rounded-xl text-slate-400 transition-colors hover:text-white sm:w-11"
              >
                {active && (
                  <motion.span
                    layoutId="dock-active"
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-tech/30 to-ok/20 ring-1 ring-tech/50"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`relative h-[18px] w-[18px] ${active ? 'text-white' : ''}`} />
                <span className="sr-only">
                  Etapa {i + 1}: {s.titulo}
                </span>
                <span className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {i + 1}. {s.curto}
                </span>
              </button>
            )
          })}

          <div className="mx-1 hidden h-6 w-px bg-slate-800 sm:block" />

          <DockBtn label="Próxima (→)" onClick={next} disabled={index === SLIDES.length - 1}>
            <ChevronRight className="h-5 w-5" />
          </DockBtn>
          <DockBtn
            className="hidden sm:grid" // no celular o botão do topo já faz isso
            label={presenting ? 'Sair da tela cheia (Esc)' : 'Tela cheia (F)'}
            onClick={onTogglePresent}
          >
            {presenting ? <Minimize2 className="h-[18px] w-[18px]" /> : <Maximize2 className="h-[18px] w-[18px]" />}
          </DockBtn>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

function DockBtn({
  children,
  label,
  onClick,
  disabled,
  className = 'grid',
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`${className} h-11 w-[min(2.75rem,calc((100vw-1.5rem)/8))] place-items-center rounded-xl text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent sm:w-11`}
    >
      {children}
    </button>
  )
}
