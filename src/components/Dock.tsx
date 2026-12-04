import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ChevronUp, Maximize2, Minimize2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'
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

export function Dock(props: Props) {
  const { mobile } = useDeviceCapabilities()
  return mobile ? <BarraMovel {...props} /> : <DockAmplo {...props} />
}

/** Celular: barra de polegar com Anterior, posição (abre a lista de etapas) e Próximo. */
function BarraMovel({ index, go, prev, next, visible }: Props) {
  const [lista, setLista] = useState(false)
  const total = SLIDES.length

  useEffect(() => setLista(false), [index])
  useEffect(() => {
    if (!lista) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setLista(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lista])

  const botao =
    'flex min-h-12 items-center justify-center gap-1 rounded-xl px-1 text-sm font-semibold transition-[background-color,transform] active:scale-[0.98] disabled:opacity-30'

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Navegação da apresentação"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-8px_24px_-16px_rgba(15,23,42,0.25)] backdrop-blur-xl px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2"
        >
          {lista && (
            <>
              <button aria-label="Fechar lista de etapas" tabIndex={-1} className="fixed inset-0 -z-10 cursor-default" onClick={() => setLista(false)} />
              <ol id="lista-etapas" className="absolute inset-x-2 bottom-full mb-2 max-h-[60dvh] overflow-y-auto rounded-2xl border border-slate-300 bg-white p-1.5 shadow-2xl">
                {SLIDES.map((s, i) => (
                  <li key={s.id}>
                    <button
                      onClick={() => {
                        go(i)
                        setLista(false)
                      }}
                      aria-current={i === index ? 'step' : undefined}
                      className={`${botao} w-full !justify-start gap-3 !px-3 text-left ${i === index ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      <s.icon className="h-4 w-4 shrink-0" />
                      {i + 1}. {s.curto}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
          <div className="grid grid-cols-[1fr_auto_1fr] gap-1.5 min-[360px]:gap-2">
            <button onClick={prev} disabled={index === 0} className={`${botao} border border-slate-300 bg-white text-slate-800`}>
              <ChevronLeft className="h-5 w-5 shrink-0" /> Anterior
            </button>
            <button
              onClick={() => setLista((v) => !v)}
              aria-expanded={lista}
              aria-controls="lista-etapas"
              className={`${botao} num whitespace-nowrap text-xs text-slate-600`}
            >
              Etapa {index + 1} de {total}
              <ChevronUp className={`h-3.5 w-3.5 transition-transform ${lista ? 'rotate-180' : ''}`} />
            </button>
            <button onClick={next} disabled={index === total - 1} className={`${botao} bg-ok text-white`}>
              Próximo <ChevronRight className="h-5 w-5 shrink-0" />
            </button>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

function DockAmplo({ index, go, prev, next, presenting, onTogglePresent, visible }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Navegação da apresentação"
          initial={{ opacity: 0, y: 24, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 24, x: '-50%' }}
          transition={{ duration: 0.3 }}
          className="glass fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex items-center gap-0.5 !rounded-2xl p-1 sm:gap-1 sm:p-1.5 !bg-white/95 backdrop-blur-xl !shadow-lg !shadow-slate-900/10"
        >
          <DockBtn label="Anterior (←)" onClick={prev} disabled={index === 0}>
            <ChevronLeft className="h-5 w-5" />
          </DockBtn>

          <div className="mx-1 hidden h-6 w-px bg-slate-100 sm:block" />

          {SLIDES.map((s, i) => {
            const Icon = s.icon
            const active = i === index
            return (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-current={active ? 'step' : undefined}
                className="group relative grid h-11 w-11 place-items-center rounded-xl text-slate-500 transition-[color,transform] hover:text-slate-900 active:scale-95"
              >
                {active && (
                  <motion.span
                    layoutId="dock-active"
                    className="absolute inset-0 rounded-xl bg-blue-600 shadow-sm shadow-blue-600/30"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`relative h-[1.125rem] w-[1.125rem] ${active ? 'text-white' : ''}`} />
                <span className="sr-only">
                  Etapa {i + 1}: {s.titulo}
                </span>
                <span className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {i + 1}. {s.curto}
                </span>
              </button>
            )
          })}

          <div className="mx-1 hidden h-6 w-px bg-slate-100 sm:block" />

          <DockBtn label="Próxima (→)" onClick={next} disabled={index === SLIDES.length - 1}>
            <ChevronRight className="h-5 w-5" />
          </DockBtn>
          <DockBtn
            label={presenting ? 'Sair da tela cheia (Esc)' : 'Tela cheia (F)'}
            onClick={onTogglePresent}
          >
            {presenting ? <Minimize2 className="h-[1.125rem] w-[1.125rem]" /> : <Maximize2 className="h-[1.125rem] w-[1.125rem]" />}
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
      className={`${className} h-11 w-11 place-items-center rounded-xl text-slate-600 transition-[color,background-color,transform] hover:bg-slate-100 hover:text-slate-900 active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent`}
    >
      {children}
    </button>
  )
}
