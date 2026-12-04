import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, X } from 'lucide-react'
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
import { usePresentation } from './hooks/usePresentation'
import { usePersistentState } from './hooks/usePersistentState'
import { POSTO } from './data/content'

const variants = {
  enter: (dir: number) => ({ opacity: 0, y: 20, x: dir * 40 }),
  center: { opacity: 1, y: 0, x: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  exit: (dir: number) => ({ opacity: 0, y: -6, x: dir * -24, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }),
}

export default function App() {
  const [[index, dir], setPage] = useState<[number, number]>([0, 0])
  const pres = usePresentation()
  // ms = null mantém o aviso na tela até o próximo
  const [toast, setToast] = useState<{ msg: string; ms: number | null } | null>(null)
  useEffect(() => {
    if (!toast?.ms) return
    const id = window.setTimeout(() => setToast(null), toast.ms)
    return () => window.clearTimeout(id)
  }, [toast])
  const [summaryOpen, setSummaryOpen] = useState(false)
  const closeSummary = useCallback(() => setSummaryOpen(false), [])

  // Estado do checklist (Etapa 6) — persiste no navegador
  const [feitos, setFeitos] = usePersistentState<Record<string, boolean>>('nfe55:checklist', {})
  const [cliente, setCliente] = usePersistentState('nfe55:cliente', POSTO.razao)
  const [consultor, setConsultor] = usePersistentState('nfe55:consultor', 'Ricardo Albuquerque')

  const total = SLIDES.length

  // Pré-carrega as demais etapas em segundo plano: a troca de slide não espera a rede.
  useEffect(() => {
    const warm = () => {
      import('./components/slides/SlideComparison').catch(() => {})
      import('./components/slides/SlideSimulator').catch(() => {})
      import('./components/slides/SlideWorkflow').catch(() => {})
      import('./components/slides/SlideException').catch(() => {})
      import('./components/slides/SlideChecklist').catch(() => {})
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
  const next = useCallback(() => go(index + 1), [go, index])
  const prev = useCallback(() => go(index - 1), [go, index])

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
        default:
          if (/^[1-6]$/.test(e.key)) go(Number(e.key) - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, go, total, pres, summaryOpen])

  // Escala tipográfica para projetor no modo apresentação
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = pres.presenting ? 'clamp(16px, 1.08vw, 24px)' : ''
    return () => {
      root.style.fontSize = ''
    }
  }, [pres.presenting])

  // Aviso ao entrar no modo apresentação
  useEffect(() => {
    if (!pres.presenting) return
    const id = window.setTimeout(() => {
      setToast({
        msg:
          pres.nativeFs || document.fullscreenElement
            ? 'Modo Apresentação · ← → para navegar · F ou Esc para sair'
            : 'Modo Apresentação imersivo · ← → para navegar · Esc para sair (F11 = tela cheia do navegador)',
        ms: 4000,
      })
    }, 250)
    return () => window.clearTimeout(id)
  }, [pres.presenting, pres.nativeFs])

  // Swipe em tablets/celulares
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    // Um segundo dedo (pinça) ou o resumo aberto cancelam o gesto de troca de etapa
    touch.current = e.touches.length === 1 && !summaryOpen ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 80 && Math.abs(dy) < 40) (dx < 0 ? next : prev)()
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
  const slideProps = { go, next, presenting: pres.presenting, onPresent: pres.enter }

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
      className={`relative h-[100dvh] overflow-hidden ${pres.presenting ? 'presenting' : ''} ${pres.idle ? 'idle' : ''}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (touch.current = null)}
    >
      {/* Fundo */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-tech/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[420px] w-[620px] rounded-full bg-ok/[0.07] blur-[120px]" />

      <TopBar
        index={index}
        total={total}
        presenting={pres.presenting}
        onTogglePresent={pres.toggle}
      />

      <main className="palco">
        <AnimatePresence initial={false} custom={dir} mode="wait">
          <motion.section
            key={SLIDES[index].id}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className={`scroll-slim absolute inset-0 overflow-y-auto overflow-x-hidden ${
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

      {/* HUD do modo apresentação */}
      <AnimatePresence>
        {pres.presenting && showChrome && (
          <motion.button
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={pres.exit}
            className="btn-ghost fixed right-4 top-4 z-40 !px-3 !py-2 text-xs"
          >
            <X className="h-4 w-4" /> Sair da apresentação
          </motion.button>
        )}
      </AnimatePresence>
      {pres.presenting && (
        <div className="num pointer-events-none fixed bottom-5 right-6 z-30 text-sm font-semibold text-slate-400">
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
            className="glass fixed bottom-28 left-1/2 z-[70] flex w-max max-w-[calc(100vw-2rem)] items-center gap-2 px-4 py-2.5 text-sm text-slate-200 shadow-2xl"
          >
            <Maximize2 className="h-4 w-4 shrink-0 text-tech" />
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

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
