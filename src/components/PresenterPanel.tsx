import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Lightbulb, Mic, Minus, Pause, Play, RotateCcw, Shield, X } from 'lucide-react'
import { useState } from 'react'
import { NOTAS } from '../data/presenterNotes'
import type { MeetingTimer } from '../hooks/useMeetingTimer'
import type { EstadoConsultor } from '../hooks/usePresenterMode'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'
import { SLIDES } from './slides/registry'

type Props = {
  estado: EstadoConsultor
  index: number
  timer: MeetingTimer
  expandido: boolean
  setExpandido: (v: boolean) => void
  abrir: () => void
  minimizar: () => void
  fechar: () => void
}

const icone = 'toque grid shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900'

export default function PresenterPanel({ estado, index, timer, expandido, setExpandido, abrir, minimizar, fechar }: Props) {
  const { largo } = useDeviceCapabilities()
  const slide = SLIDES[index]
  const nota = NOTAS[slide.id]
  const [entrou] = useState(() => ({ lado: { x: '100%' }, base: { y: 32, opacity: 0 } }))
  const inicio = largo ? entrou.lado : entrou.base

  return (
    // Gestos dentro do painel não trocam de etapa
    <div className="print:hidden" onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
      {estado === 'minimizado' && (
        <button
          onClick={abrir}
          aria-label={`Abrir Modo Consultor (cronômetro ${timer.tempo})`}
          className="fixed bottom-24 right-0 z-[45] grid h-11 w-11 place-items-center rounded-l-xl border border-r-0 border-amber-200 bg-white text-amber-700 hover:text-amber-900"
        >
          <Mic className="h-4 w-4" />
        </button>
      )}
      <AnimatePresence>
        {estado === 'aberto' && (
          <motion.aside
            key={largo ? 'gaveta' : 'folha'}
            aria-label="Modo Consultor"
            initial={inicio}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={inicio}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed flex flex-col border-amber-400 bg-white/[0.98] shadow-2xl backdrop-blur-xl ${
              largo
                ? 'inset-y-0 right-0 z-[45] w-[var(--gaveta)] border-l-2'
                : `folha-consultor inset-x-0 z-[39] rounded-t-2xl border-t ${expandido ? 'h-[calc(100dvh-10rem)]' : 'h-[45dvh]'}`
            }`}
          >
            <div className="consultor-cab border-b border-amber-200 bg-amber-50/80 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="whitespace-nowrap rounded-md border border-amber-300 bg-amber-100 px-2 py-1 text-xs font-bold tracking-wide text-amber-800">
                  MODO CONSULTOR
                </span>
                <div className="flex items-center">
                  {!largo && (
                    <button
                      onClick={() => setExpandido(!expandido)}
                      aria-expanded={expandido}
                      aria-label={expandido ? 'Recolher painel' : 'Expandir painel'}
                      className={icone}
                    >
                      {expandido ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
                    </button>
                  )}
                  <button onClick={minimizar} aria-label="Minimizar painel" title="Minimizar" className={icone}>
                    <Minus className="h-5 w-5" />
                  </button>
                  <button onClick={fechar} aria-label="Fechar Modo Consultor" className={`${icone} !flex items-center gap-1.5 px-2 text-xs font-semibold`}>
                    <X className="h-4 w-4" /> <span className="hidden min-[360px]:inline">Fechar</span>
                    {largo && <kbd>Esc</kbd>}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span role="timer" aria-label="Tempo de reunião" className="num mr-2 font-mono text-2xl font-semibold text-slate-900">
                  {timer.tempo}
                </span>
                <button onClick={timer.alternar} aria-label={timer.rodando ? 'Pausar cronômetro' : 'Iniciar cronômetro'} className={icone}>
                  {timer.rodando ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </button>
                <button onClick={timer.zerar} aria-label="Zerar cronômetro" title="Zerar" className={icone}>
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <p className="num text-xs text-slate-500">
                    Etapa {index + 1} de {SLIDES.length} · {slide.titulo} · sugestão: {nota.minutos} min
                  </p>
                  <Bloco icon={Mic} titulo="O que falar" tom="text-blue-700">
                    <p className="text-base leading-relaxed text-slate-800">{nota.falar}</p>
                  </Bloco>
                  <Bloco icon={Lightbulb} titulo="Argumento de valor" tom="text-emerald-700">
                    <p className="text-sm leading-relaxed text-slate-600">{nota.valor}</p>
                  </Bloco>
                  <Bloco icon={Shield} titulo="Quebra de objeção" tom="text-amber-700">
                    <p className="text-sm font-semibold text-slate-900">“{nota.objecao.pergunta}”</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{nota.objecao.resposta}</p>
                  </Bloco>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

function Bloco({ icon: Icon, titulo, tom, children }: { icon: typeof Mic; titulo: string; tom: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-3">
      <h2 className={`mb-1.5 flex items-center gap-2 text-sm font-semibold ${tom}`}>
        <Icon className="h-4 w-4 shrink-0" /> {titulo}
      </h2>
      {children}
    </section>
  )
}
