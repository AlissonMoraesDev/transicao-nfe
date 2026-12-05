import { motion } from 'framer-motion'
import { Check, FileDown, FileText, RotateCcw, UserRound } from 'lucide-react'
import { SlideHeader, rise, stagger } from '../ui'
import { CHECKLIST, CONSULTORIA } from '../../data/content'
import { Assinatura } from '../Assinatura'
import type { SlideProps } from './registry'

type Props = SlideProps & {
  feitos: Record<string, boolean>
  setFeitos: (f: Record<string, boolean>) => void
  cliente: string
  setCliente: (v: string) => void
  consultor: string
  setConsultor: (v: string) => void
  onOpenSummary: () => void
  onExportPdf: () => void
}

export default function SlideChecklist({
  feitos,
  setFeitos,
  cliente,
  setCliente,
  consultor,
  setConsultor,
  onOpenSummary,
  onExportPdf,
}: Props) {
  const total = CHECKLIST.length
  const n = CHECKLIST.filter((c) => feitos[c.id]).length
  const pct = Math.round((n / total) * 100)
  const R = 46
  const C = 2 * Math.PI * R

  const toggle = (id: string) => setFeitos({ ...feitos, [id]: !feitos[id] })

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader
        titulo="Checklist de implantação para 14/12/2026"
        sub="Marque as etapas que o cliente já concluiu. O progresso fica salvo neste navegador e pode ser baixado em PDF."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <motion.ul variants={stagger} className="space-y-2.5">
          {CHECKLIST.map((c, i) => {
            const on = Boolean(feitos[c.id])
            return (
              <motion.li key={c.id} variants={rise}>
                <button
                  onClick={() => toggle(c.id)}
                  aria-pressed={on}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-[background-color,border-color,transform] active:scale-[0.98] ${
                    on ? 'border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-white shadow-sm shadow-slate-900/5 hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition-colors ${
                      on ? 'border-ok bg-ok text-white' : 'border-slate-400'
                    }`}
                  >
                    {on && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}>
                        <Check className="h-4 w-4" strokeWidth={3} />
                      </motion.span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className={`text-base font-bold ${on ? 'text-emerald-900' : 'text-slate-900'}`}>
                        {i + 1}. {c.titulo}
                      </span>
                      <span className="text-xs text-slate-500">{c.responsavel}</span>
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-500">{c.descricao}</span>
                  </span>
                </button>
              </motion.li>
            )
          })}
        </motion.ul>

        {/* Painel de prontidão */}
        <motion.aside variants={rise} className="glass flex flex-col p-5">
          <p className={`text-sm font-semibold ${pct === 100 ? 'text-emerald-700' : 'text-slate-600'}`}>{pct === 100 ? 'Pronto para 14/12/2026' : 'Prontidão para 14/12/2026'}</p>
          <div className="relative mx-auto my-4 h-36 w-36 rounded-full">
            {pct === 100 && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full border-4 border-ok"
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 1.3, opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
            <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
              <circle cx="55" cy="55" r={R} fill="none" stroke="#E2E8F0" strokeWidth="10" />
              <motion.circle
                cx="55"
                cy="55"
                r={R}
                fill="none"
                stroke={pct === 100 ? '#059669' : '#2563EB'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                initial={false}
                animate={{ strokeDashoffset: C - (C * pct) / 100 }}
                transition={{ type: 'spring', stiffness: 80, damping: 18 }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="num text-3xl font-extrabold text-slate-900">{pct}%</p>
                <p className="num text-xs text-slate-500">
                  {n} de {total}
                </p>
              </div>
            </div>
          </div>
          {n === 0 && (
            <p className="mb-3 text-center text-xs leading-relaxed text-slate-500">
              Nenhuma etapa concluída ainda. Toque em uma etapa para marcá-la.
            </p>
          )}
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <motion.div
              className="h-full w-full origin-left bg-gradient-to-r from-tech to-ok"
              initial={false}
              animate={{ scaleX: pct / 100 }}
            />
          </div>

          <label className="text-xs text-slate-500" htmlFor="cliente">
            Cliente
          </label>
          <input
            id="cliente"
            maxLength={80}
            autoComplete="off"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            className="mb-3 mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 min-h-11 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
          />
          <label className="text-xs text-slate-500" htmlFor="consultor">
            Consultor responsável
          </label>
          <div className="relative mt-1">
            <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="consultor"
              maxLength={80}
              autoComplete="off"
              value={consultor}
              onChange={(e) => setConsultor(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white min-h-11 py-2 pl-9 pr-3 text-base text-slate-900 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
            />
          </div>

          <div className="mt-5 space-y-2">
            <button onClick={onOpenSummary} className="btn-primary w-full">
              <FileText className="h-4 w-4" /> Ver resumo do plano
            </button>
            <button onClick={onExportPdf} className="btn-ghost w-full">
              <FileDown className="h-4 w-4" /> Baixar plano em PDF
            </button>
            {n > 0 && (
              <button onClick={() => setFeitos({})} className="toque flex w-full items-center justify-center gap-1 text-xs text-slate-500 hover:text-slate-800">
                <RotateCcw className="h-3 w-3" /> Desmarcar todas as etapas
              </button>
            )}
          </div>
        </motion.aside>
      </div>

      <motion.footer variants={rise} className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs text-slate-500">
        <span>
          <b className="font-semibold text-slate-500">{CONSULTORIA.nome}</b> · {CONSULTORIA.slogan}
        </span>
        <span className="flex flex-wrap gap-x-1.5">
          {CONSULTORIA.contato.split(' · ').map((p, i) => (
            <span key={p} className="whitespace-nowrap">
              {i > 0 && '· '}
              {p}
            </span>
          ))}
        </span>
        <Assinatura className="w-full" />
      </motion.footer>
    </motion.div>
  )
}
