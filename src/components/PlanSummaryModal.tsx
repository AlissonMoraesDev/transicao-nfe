import { AnimatePresence, motion } from 'framer-motion'
import { FileDown, Printer, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { CHECKLIST, CONSULTORIA, DATABIT, ORIENTACOES } from '../data/content'
import { Assinatura } from './Assinatura'
import { isEmbeddedHost } from '../lib/hostDownloads'

type Props = {
  open: boolean
  onClose: () => void
  cliente: string
  consultor: string
  feitos: Record<string, boolean>
  onExportPdf: () => void
}

/**
 * Resumo limpo (fundo branco) do plano. O mesmo conteúdo é renderizado em #print-area,
 * que é o único elemento visível ao imprimir (ver @media print em index.css).
 */
export function PlanSummaryModal({ open, onClose, cliente, consultor, feitos, onExportPdf }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const trigger = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab' || !dialogRef.current) return
      // Mantém o Tab dentro do resumo enquanto ele estiver aberto
      const foco = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]')
      const primeiro = foco[0]
      const ultimo = foco[foco.length - 1]
      const fora = !dialogRef.current.contains(document.activeElement)
      if (e.shiftKey && (fora || document.activeElement === primeiro)) {
        e.preventDefault()
        ultimo?.focus()
      } else if (!e.shiftKey && (fora || document.activeElement === ultimo)) {
        e.preventDefault()
        primeiro?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      trigger?.focus?.()
    }
  }, [open, onClose])

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="resumo-titulo"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <p id="resumo-titulo" className="text-sm font-semibold text-slate-700">
                  Resumo do plano de ação
                </p>
                <div className="flex items-center gap-2">
                  <button onClick={onExportPdf} className="btn bg-ok !py-2 text-xs text-white hover:bg-emerald-800">
                    <FileDown className="h-4 w-4" /> Baixar PDF
                  </button>
                  {!isEmbeddedHost() && (
                    <button onClick={() => window.print()} className="btn border border-slate-300 bg-white !py-2 text-xs text-slate-700 hover:bg-slate-100">
                      <Printer className="h-4 w-4" /> Imprimir
                    </button>
                  )}
                  <button ref={closeRef} onClick={onClose} aria-label="Fechar" className="grid h-11 w-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-200">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div tabIndex={0} role="region" aria-label="Conteúdo do resumo" className="max-h-[70vh] overflow-y-auto overscroll-contain supports-[height:100dvh]:max-h-[70dvh]">
                <PlanoDocumento cliente={cliente} consultor={consultor} feitos={feitos} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Versão de impressão (sempre no DOM, só aparece em @media print) */}
      {createPortal(
        <div id="print-area">
          <PlanoDocumento cliente={cliente} consultor={consultor} feitos={feitos} print />
        </div>,
        document.body,
      )}
    </>
  )
}

function PlanoDocumento({
  cliente,
  consultor,
  feitos,
  print,
}: {
  cliente: string
  consultor: string
  feitos: Record<string, boolean>
  print?: boolean
}) {
  const n = CHECKLIST.filter((c) => feitos[c.id]).length
  const pct = Math.round((n / CHECKLIST.length) * 100)
  const hoje = new Date().toLocaleDateString('pt-BR')

  return (
    <article className={`bg-white font-sans text-slate-700 ${print ? 'p-0' : 'p-6 sm:p-10'}`} style={{ colorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>
      <div className="flex items-start justify-between border-b-2 border-emerald-600 pb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
          {DATABIT.nome} ·{' '}
          <a href={DATABIT.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center normal-case tracking-normal underline">
            {DATABIT.dominio}
          </a>
        </p>
        <p className="text-xs text-slate-500">Emitido em {hoje}</p>
      </div>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">Plano de Ação: Prontidão para 14/12/2026</h1>
      <p className="mt-1 text-sm text-slate-600">NF-e modelo 55 e faturamento por cliente e centro de custo · Ajustes SINIEF 32/2025 e 29/2026</p>

      <div className="mt-5 grid grid-cols-3 gap-4 rounded-xl border border-slate-200 p-4 text-sm">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Cliente</p>
          <p className="break-words font-semibold text-slate-900">{cliente || '—'}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Consultor</p>
          <p className="break-words font-semibold text-slate-900">{consultor || '—'}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">Prontidão</p>
          <p className="num text-xl font-extrabold text-slate-900">{pct}%</p>
        </div>
        <div className="col-span-3">
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
          </div>
          <p className="num mt-1 text-xs text-slate-500">
            {n} de {CHECKLIST.length} etapas concluídas
          </p>
        </div>
      </div>

      <h2 className="mt-6 text-base font-bold text-slate-900">Checklist de implantação</h2>
      <ol className="mt-2 divide-y divide-slate-200">
        {CHECKLIST.map((c, i) => {
          const on = Boolean(feitos[c.id])
          return (
            <li key={c.id} className="flex gap-3 py-3" style={{ breakInside: 'avoid' }}>
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border-2 text-[11px] font-bold ${
                  on ? 'border-ok bg-ok text-white' : 'border-slate-400'
                }`}
              >
                {on ? '✓' : ''}
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">
                    {i + 1}. {c.titulo}
                  </p>
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${on ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {on ? 'CONCLUÍDO' : 'PENDENTE'}
                  </span>
                </div>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{c.descricao}</p>
                <p className="mt-1 text-xs text-slate-500">Responsável: {c.responsavel}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <div style={{ breakInside: 'avoid' }}>
      <h2 className="mt-6 text-base font-bold text-slate-900">Orientações-chave para a equipe</h2>
      <ol className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-600">
        {ORIENTACOES.map((o, i) => (
          <li key={i} className="flex gap-2" style={{ breakInside: 'avoid' }}>
            <span className="num font-bold text-blue-600">{i + 1}</span>
            {o}
          </li>
        ))}
      </ol>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-10 text-xs text-slate-500" style={{ breakInside: 'avoid' }}>
        <div className="break-words border-t border-slate-400 pt-1.5">
          Gestor responsável (cliente)
          <br />
          {cliente}
        </div>
        <div className="break-words border-t border-slate-400 pt-1.5">
          Consultor {DATABIT.nome}
          <br />
          {consultor}
        </div>
      </div>
      <p className="mt-8 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
        {CONSULTORIA.contato}
      </p>
      <Assinatura className="mt-1 text-[11px] text-slate-500" />
    </article>
  )
}
