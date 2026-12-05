import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Mic, X } from 'lucide-react'
import { TopBar } from './components/TopBar'
import { Dock } from './components/Dock'
import { ErrorBoundary } from './components/ErrorBoundary'
import { PlanSummaryModal } from './components/PlanSummaryModal'
import { SLIDES } from './components/slides/registry'
const SlideHero = lazy(() => import('./components/slides/SlideHero'))
const SlideComparison = lazy(() => import('./components/slides/SlideComparison'))
const SlideSimulator = lazy(() => import('./components/slides/SlideSimulator'))
const SlideWorkflow = lazy(() => import('./components/slides/SlideWorkflow'))
const SlideException = lazy(() => import('./components/slides/SlideException'))
const SlideChecklist = lazy(() => import('./components/slides/SlideChecklist'))
const SlideClosing = lazy(() => import('./components/slides/SlideClosing'))
const PresenterPanel = lazy(() => import('./components/PresenterPanel'))
import { usePresentation } from './hooks/usePresentation'
import { usePersistentState } from './hooks/usePersistentState'
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities'
import { usePresenterMode } from './hooks/usePresenterMode'
import { useMeetingTimer } from './hooks/useMeetingTimer'
import { CONSULTOR_PADRAO, DATABIT, EMITENTE, type Perfil } from './data/content'
import { useSuperficie } from './hooks/useSuperficie'

const variants = {
  enter: (dir: number) => ({ opacity: 0, y: 28, x: dir * 24, scale: 1 }),
  center: { opacity: 1, y: 0, x: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 28 } },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } },
}

export default function App() {
  const [[index, dir], setPage] = useState<[number, number]>([0, 0])
  const pres = usePresentation()
  const { touch: dedo } = useDeviceCapabilities()
  // ms = null mantém o aviso na tela até o próximo
  const [toast, setToast] = useState<{ msg: string; ms: number | null; consultor?: boolean } | null>(null)
  useEffect(() => {
    if (!toast?.ms) return
    const id = window.setTimeout(() => setToast(null), toast.ms)
    return () => window.clearTimeout(id)
  }, [toast])
  const [summaryOpen, setSummaryOpen] = useState(false)
  const closeSummary = useCallback(() => setSummaryOpen(false), [])

  const avisarConsultor = useCallback(() => setToast({ msg: 'Modo Consultor disponível (Tecla P)', ms: 3000, consultor: true }), [])
  const consultorModo = usePresenterMode({ bloqueado: summaryOpen, onAviso: avisarConsultor })
  const { alternar: alternarConsultor } = consultorModo
  const timer = useMeetingTimer()
  const [expandido, setExpandido] = useState(false)
  // O painel só é baixado quando alguém o abre; depois fica montado para animar a saída
  const [usouPainel, setUsouPainel] = useState(false)
  useEffect(() => {
    if (consultorModo.estado !== 'fechado') setUsouPainel(true)
  }, [consultorModo.estado])

  // Estado do checklist (Etapa 6) — persiste no navegador
  const [feitos, setFeitos] = usePersistentState<Record<string, boolean>>('nfe55:checklist', {})
  const [cliente, setCliente] = usePersistentState('nfe55:cliente', EMITENTE.razao)
  useEffect(() => {
    if (cliente === 'Auto Posto Litoral Ltda') setCliente(EMITENTE.razao)
  }, [cliente, setCliente])
  const [consultor, setConsultor] = usePersistentState('nfe55:consultor', CONSULTOR_PADRAO)
  // Navegadores que já abriram a apresentação guardaram o nome de exemplo antigo
  useEffect(() => {
    if (consultor === 'Ricardo Albuquerque') setConsultor(CONSULTOR_PADRAO)
  }, [consultor, setConsultor])

  const total = SLIDES.length
  const [segmento, setSegmento] = usePersistentState<string>('nfe55:segmento', 'publico')
  const superficie = useSuperficie()

  // Pré-carrega as demais etapas em segundo plano: a troca de slide não espera a rede.
  useEffect(() => {
    const warm = () => {
      import('./components/slides/SlideComparison').catch(() => {})
      import('./components/slides/SlideSimulator').catch(() => {})
      import('./components/slides/SlideWorkflow').catch(() => {})
      import('./components/slides/SlideException').catch(() => {})
      import('./components/slides/SlideChecklist').catch(() => {})
      import('./components/slides/SlideClosing').catch(() => {})
    }
    const id = window.setTimeout(warm, 800)
    return () => window.clearTimeout(id)
  }, [])
  const go = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(total - 1, i))
      setPage(([cur]) => (n === cur ? [cur, 0] : [n, n > cur ? 1 : -1]))
    },
    [total],
  )
  // Passo relativo ao estado mais recente: toques repetidos não usam um índice velho nem passam dos limites.
  const andar = useCallback(
    (d: 1 | -1) =>
      setPage(([cur]) => {
        const n = Math.max(0, Math.min(total - 1, cur + d))
        return n === cur ? [cur, 0] : [n, d]
      }),
    [total],
  )
  const next = useCallback(() => andar(1), [andar])
  const prev = useCallback(() => andar(-1), [andar])

  // Navegação por teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [role="tablist"], [contenteditable="true"]') || summaryOpen) return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault()
          next()
          break
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault()
          prev()
          break
        case 'Home':
          go(0)
          break
        case 'End':
          go(total - 1)
          break
        case 'f':
        case 'F':
          pres.toggle()
          break
        case 'p':
        case 'P':
          if (!e.repeat) alternarConsultor()
          break
        default:
          if (/^[1-9]$/.test(e.key) && Number(e.key) <= total) go(Number(e.key) - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, go, total, pres, summaryOpen, alternarConsultor])

  // Escala tipográfica para projetor no modo apresentação
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = pres.presenting ? 'clamp(16px, 1.08vw, 42px)' : ''
    return () => {
      root.style.fontSize = ''
    }
  }, [pres.presenting])

  // Aviso ao entrar no modo apresentação
  useEffect(() => {
    if (!pres.presenting) return
    const id = window.setTimeout(() => {
      setToast({
        msg: dedo
          ? 'Modo Apresentação · toque nas laterais ou deslize para navegar'
          : pres.nativeFs || document.fullscreenElement
            ? 'Modo Apresentação · ← → para navegar · F ou Esc para sair'
            : 'Modo Apresentação imersivo · ← → para navegar · Esc para sair (F11 = tela cheia do navegador)',
        ms: 4000,
      })
    }, 250)
    return () => window.clearTimeout(id)
  }, [pres.presenting, pres.nativeFs, dedo])

  // Swipe em tablets/celulares: só troca de etapa quando o gesto é claramente horizontal
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    // Um segundo dedo (pinça), o resumo aberto ou um campo de texto cancelam o gesto
    const campo = (e.target as HTMLElement).closest('input, textarea, select')
    touch.current =
      e.touches.length === 1 && !summaryOpen && !campo ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) (dx < 0 ? next : prev)()
  }

  // Zonas de toque: 15% de cada borda. Sem camada por cima, então nada no centro (ou clicável) é bloqueado.
  const onToqueLateral = (e: React.MouseEvent) => {
    if (!dedo || summaryOpen) return
    const alvo = e.target as HTMLElement
    if (alvo.closest('button, a, input, label, select, textarea, summary, [role="tab"], [role="tablist"], [role="button"]')) return
    if (window.getSelection()?.toString()) return
    const x = e.clientX / window.innerWidth
    if (x <= 0.15) prev()
    else if (x >= 0.85) next()
  }

  // jsPDF é carregado sob demanda (fora do bundle inicial)
  const exporting = useRef(false)
  const exportPdf = async () => {
    if (exporting.current) return
    exporting.current = true
    setToast({ msg: 'Gerando o PDF do plano…', ms: null })
    let msg = 'Não foi possível gerar o PDF. Recarregue a página e tente de novo; o checklist continua salvo.'
    try {
      const { exportChecklistPdf } = await import('./lib/exportChecklistPdf')
      const st = await exportChecklistPdf({ cliente, consultor, feitos })
      msg =
        st === 'saved'
          ? 'PDF do plano baixado'
          : st === 'declined'
            ? 'Download cancelado'
            : 'Este ambiente não permite baixar o PDF. Abra a apresentação direto no navegador.'
    } catch {
      /* mantém a mensagem de falha */
    } finally {
      exporting.current = false
    }
    setToast({ msg, ms: 6000 })
  }
  const slideProps = { go, next, presenting: pres.presenting, onPresent: pres.enter, segmento: segmento as Perfil['id'], setSegmento }

  const renderSlide = () => {
    switch (SLIDES[index].id) {
      case 'hero':
        return <SlideHero {...slideProps} />
      case 'comparativo':
        return <SlideComparison {...slideProps} />
      case 'simulador':
        return <SlideSimulator {...slideProps} />
      case 'fluxo':
        return <SlideWorkflow {...slideProps} />
      case 'excecao':
        return <SlideException {...slideProps} />
      case 'encerramento':
        return <SlideClosing {...slideProps} />
      default:
        return (
          <SlideChecklist
            {...slideProps}
            feitos={feitos}
            setFeitos={setFeitos}
            cliente={cliente}
            setCliente={setCliente}
            consultor={consultor}
            setConsultor={setConsultor}
            onOpenSummary={() => setSummaryOpen(true)}
            onExportPdf={exportPdf}
          />
        )
    }
  }

  const showChrome = !pres.presenting || !pres.idle

  return (
    <div
      className={`relative h-screen overflow-hidden supports-[height:100dvh]:h-[100dvh] supports-[overflow:clip]:overflow-clip ${pres.presenting ? 'presenting' : ''} ${pres.idle ? 'idle' : ''} ${
        consultorModo.estado === 'aberto' ? `consultor-aberto ${expandido ? 'consultor-expandido' : ''}` : ''
      }`}
      {...superficie}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (touch.current = null)}
    >
      {/* Fundo: gradiente radial muito suave no topo */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,#EFF6FF_0%,#F8FAFC_55%,#F1F5F9_100%)]" />

      <TopBar
        index={index}
        total={total}
        presenting={pres.presenting}
        onTogglePresent={pres.toggle}
        onToqueTriplo={alternarConsultor}
      />

      <main className="palco">
        {/* Número monumental ao fundo: se desloca de leve com o ponteiro */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={SLIDES[index].id}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="marca num"
            >
              {SLIDES[index].marca}
            </motion.span>
          </AnimatePresence>
        </div>
        <AnimatePresence initial={false} custom={dir} mode="wait">
          <motion.section
            key={SLIDES[index].id}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            onClick={onToqueLateral}
            transformTemplate={(_, t) => `translateZ(0) ${t === 'none' ? '' : t}`}
            className={`scroll-slim overscroll-contain absolute inset-0 overflow-y-auto overflow-x-hidden ${
              pres.presenting ? 'pb-24 pt-10' : 'borda-suave pb-8 pt-3'
            }`}
            aria-label={`Etapa ${index + 1} de ${total}: ${SLIDES[index].titulo}`}
          >
            <div
              className={`mx-auto flex min-h-full w-full flex-col justify-center px-4 sm:px-6 ${
                pres.presenting ? 'max-w-[1360px] lg:px-10' : 'max-w-6xl'
              }`}
            >
              <ErrorBoundary>
                <Suspense fallback={null}>{renderSlide()}</Suspense>
              </ErrorBoundary>
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      <Dock
        index={index}
        go={go}
        prev={prev}
        next={next}
        presenting={pres.presenting}
        onTogglePresent={pres.toggle}
        visible={showChrome}
      />

      {/* Assinatura no canto, onde sobra espaço ao lado do menu */}
      {!pres.presenting && consultorModo.estado !== 'aberto' && (
        <a
          href={DATABIT.url}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-2 left-4 z-30 hidden max-w-[13rem] py-2 text-xs leading-snug text-slate-500 hover:text-slate-900 min-[1280px]:block"
        >
          Desenvolvido por <b className="font-semibold text-blue-700">{DATABIT.nome}</b>
          <br />
          {DATABIT.dominio}
        </a>
      )}

      {/* HUD do modo apresentação */}
      <AnimatePresence>
        {pres.presenting && showChrome && (
          <motion.button
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={pres.exit}
            className="btn-ghost sair-apresentacao fixed right-4 top-4 z-40 !px-3 !py-2 text-xs"
          >
            <X className="h-4 w-4" /> Sair da apresentação
          </motion.button>
        )}
      </AnimatePresence>
      {pres.presenting && (
        <div className="num contador pointer-events-none fixed bottom-5 right-6 z-30 text-sm font-semibold text-slate-500">
          {String(index + 1).padStart(2, '0')} <span className="text-slate-700">/ {String(total).padStart(2, '0')}</span>
        </div>
      )}

      <p role="status" className="sr-only">
        {toast?.msg}
      </p>
      <AnimatePresence>
        {toast && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0, y: 16, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 16, x: '-50%' }}
            className="glass aviso fixed bottom-28 left-1/2 z-[70] flex w-max max-w-[calc(100vw-2rem)] items-center gap-2 px-4 py-2.5 text-sm text-slate-700 shadow-2xl"
          >
            {toast.consultor ? (
              <Mic className="h-4 w-4 shrink-0 text-amber-700" />
            ) : (
              <Maximize2 className="h-4 w-4 shrink-0 text-blue-600" />
            )}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {usouPainel && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <PresenterPanel
              estado={consultorModo.estado}
              index={index}
              timer={timer}
              expandido={expandido}
              setExpandido={setExpandido}
              abrir={consultorModo.abrir}
              minimizar={consultorModo.minimizar}
              fechar={consultorModo.fechar}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      <PlanSummaryModal
        open={summaryOpen}
        onClose={closeSummary}
        cliente={cliente}
        consultor={consultor}
        feitos={feitos}
        onExportPdf={exportPdf}
      />
    </div>
  )
}
