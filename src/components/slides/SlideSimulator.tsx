import { AnimatePresence, motion } from 'framer-motion'
import { Building2, Check, ClipboardCheck, Droplets, FileCheck2, Fuel, Loader2, Printer, RotateCcw, ScanLine, ShoppingCart, Wrench } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SlideHeader, rise, stagger } from '../ui'
import { POSTO, PREFEITURA, VENDAS, brl, qtdFmt, totalVenda, type Venda } from '../../data/content'
import type { SlideProps } from './registry'

const ICONES = { comb: Fuel, ofi: Wrench, loja: Droplets } as const
const COR = {
  rose: 'text-rose-300 bg-rose-500/15 ring-rose-500/40',
  amber: 'text-amber-300 bg-amber-500/15 ring-amber-500/40',
  sky: 'text-sky-300 bg-sky-500/15 ring-sky-500/40',
}

type Nota = { n: number; v: Venda; total: number; data: Date }

const PASSOS = [
  { icon: ClipboardCheck, label: 'Ordem de fornecimento localizada' },
  { icon: Building2, label: 'Órgão identificado pelo CNPJ' },
  { icon: ScanLine, label: 'Itens, quem retira e limite conferidos' },
  { icon: FileCheck2, label: 'NF-e modelo 55 emitida no ato' },
]

const ordemDe = (n: number) => `OF-${String(n).padStart(5, '0')}`

export default function SlideSimulator(_: SlideProps) {
  const [sel, setSel] = useState<Venda>(VENDAS[0])
  const [fase, setFase] = useState(-1) // -1 parado · 0..3 processando · 4 impresso
  const [historico, setHistorico] = useState<Nota[]>([])
  const [atual, setAtual] = useState<Nota | null>(null)
  const timers = useRef<number[]>([])
  const impressora = useRef<HTMLDivElement>(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const processando = fase >= 0 && fase < PASSOS.length + 1 && !atual

  const registrar = () => {
    if (processando) return
    timers.current.forEach(clearTimeout)
    setAtual(null)
    setFase(0)
    PASSOS.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setFase(i + 1), 550 * (i + 1)))
    })
    timers.current.push(
      window.setTimeout(() => {
        const total = totalVenda(sel)
        const r: Nota = { n: 4521 + historico.length * 7, v: sel, total, data: new Date() }
        setAtual(r)
        setHistorico((h) => [r, ...h])
        // Em tela estreita o DANFE fica abaixo do painel: leva a pessoa até ele
        if (window.matchMedia('(max-width: 1023px)').matches) {
          const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          impressora.current?.scrollIntoView({ block: 'start', behavior: reduzido ? 'auto' : 'smooth' })
        }
      }, 550 * PASSOS.length + 150),
    )
  }

  const limpar = () => {
    timers.current.forEach(clearTimeout)
    setHistorico([])
    setAtual(null)
    setFase(-1)
  }

  const valorDoPasso = (i: number) =>
    [`Autorizada · ${sel.centroCusto}`, `${PREFEITURA.nome} · ${PREFEITURA.cnpj}`, `${sel.rotulo} · ${sel.recebedor}`, `CFOP ${[...new Set(sel.itens.map((i) => i.cfop))].join(' e ')} · simulação`][i]

  // Totais por órgão (base da fatura do período)
  const porSecretaria = VENDAS.map((v) => {
    const itens = historico.filter((h) => h.v.id === v.id)
    return { v, qtd: itens.length, total: itens.reduce((s, h) => s + h.total, 0) }
  })

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader
        titulo={<>Cada venda com sua ordem, sua NF-e e sua fatura</>}
        sub="Escolha uma venda a prazo (combustível, oficina ou loja) e registre. Veja o sistema conferir a ordem, emitir a NF-e e somar na conta do órgão."
      />

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        {/* Painel PDV */}
        <motion.div variants={rise} className="glass p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-300">PDV · Caixa 01</p>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-300">Venda a prazo / convênio</span>
          </div>

          <p className="mb-2 text-sm font-medium text-slate-300">1. Selecione a venda</p>
          <div className="grid gap-2 min-[360px]:grid-cols-3">
            {VENDAS.map((v) => {
              const Icon = ICONES[v.id]
              const on = sel.id === v.id
              return (
                <button
                  key={v.id}
                  onClick={() => {
                    setSel(v)
                    if (!processando) {
                      setFase(-1)
                      setAtual(null)
                    }
                  }}
                  disabled={processando}
                  aria-pressed={on}
                  className={`flex min-w-0 flex-col items-start rounded-xl border p-1.5 text-left transition-[background-color,border-color,transform] active:scale-[0.98] min-[360px]:p-2 sm:p-3 ${
                    on ? 'border-tech/70 bg-tech/10 ring-1 ring-tech/40' : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                  }`}
                >
                  <span className={`mb-2 inline-grid h-9 w-9 place-items-center rounded-lg ring-1 ${COR[v.cor]}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="max-w-full text-xs font-semibold leading-tight text-white [overflow-wrap:anywhere] min-[360px]:text-sm">{v.rotulo}</p>
                  <p className="max-w-full text-xs leading-snug text-slate-400">{v.resumo}</p>
                </button>
              )
            })}
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-ink/60 p-3 text-xs">
            <ul className="space-y-1.5">
              {sel.itens.map((i) => (
                <li key={i.nome} className="flex justify-between gap-3">
                  <span className="text-slate-200">
                    {i.nome} <span className="num text-slate-400">· {qtdFmt(i)}</span>
                  </span>
                  <span className="num text-slate-200">{brl(i.qtd * i.preco)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 flex justify-between border-t border-slate-800 pt-2 font-bold text-white">
              <span>Total</span>
              <span className="num">{brl(totalVenda(sel))}</span>
            </p>
          </div>

          <button onClick={registrar} aria-disabled={processando} className="btn-primary mt-4 w-full !py-3 text-base aria-disabled:cursor-wait aria-disabled:opacity-60">
            {processando ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingCart className="h-5 w-5" />}
            {processando ? 'Conferindo e emitindo…' : '2. Registrar venda'}
          </button>

          <p role="status" className="sr-only">
            {atual
              ? `Simulação: NF-e número ${atual.n} emitida para ${atual.v.secretaria}, total ${brl(atual.total)}.`
              : processando
                ? PASSOS[Math.min(fase, PASSOS.length - 1)].label
                : ''}
          </p>

          {/* Passos automáticos */}
          <ol className="mt-5 space-y-2">
            {PASSOS.map((p, i) => {
              const done = fase > i
              const doing = fase === i
              return (
                <li
                  key={p.label}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                    done
                      ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                      : 'border-slate-800 bg-slate-900/40'
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                      done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {doing ? <Loader2 className="h-4 w-4 animate-spin" /> : done ? <Check className="h-4 w-4" /> : <p.icon className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm ${done ? 'text-slate-100' : 'text-slate-400'}`}>
                      {p.label}
                      {done && <span className="sr-only"> (concluído)</span>}
                    </p>
                    <AnimatePresence>
                      {done && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="font-mono text-xs text-slate-400 [overflow-wrap:anywhere]"
                        >
                          {valorDoPasso(i)}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </li>
              )
            })}
          </ol>
        </motion.div>

        {/* Impressora + recibo */}
        <motion.div variants={rise} ref={impressora} className="flex flex-col">
          <div className="glass relative z-10 flex items-center justify-between !rounded-b-md px-5 py-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <Printer className="h-4 w-4" /> Impressora do caixa
            </span>
            <span className={`h-2 w-2 rounded-full ${processando ? 'animate-pulse bg-amber-400' : atual ? 'bg-ok' : 'bg-slate-600'}`} />
          </div>
          <div className="relative mx-4 -mt-1 min-h-[420px] overflow-hidden">
            <AnimatePresence mode="wait">
              {atual ? (
                <motion.div
                  key={atual.n}
                  initial={{ y: '-100%' }}
                  animate={{ y: 0 }}
                  exit={{ opacity: 0, y: 30 }}
                  transition={{ duration: 1.1, ease: [0.3, 0.8, 0.3, 1] }}
                >
                  <Recibo r={atual} />
                </motion.div>
              ) : (
                <motion.div
                  key="vazio"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-[400px] flex-col items-center justify-center rounded-b-xl border border-dashed border-slate-800 text-center text-sm text-slate-400"
                >
                  <Printer className="mb-2 h-6 w-6" />
                  A NF-e simulada aparece aqui após o registro.
                  <span className="mt-1 block text-xs">Escolha uma venda e toque em “Registrar venda”.</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Acúmulo por secretaria */}
      <motion.div variants={rise} className="glass mt-5 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-white">
            NF-es do período por órgão · {PREFEITURA.nome}{' '}
            <span className="num font-mono text-xs font-normal text-slate-400">({PREFEITURA.cnpj})</span>
          </p>
          {historico.length > 0 && (
            <button onClick={limpar} className="toque flex items-center gap-1 px-2 text-xs text-slate-400 hover:text-white">
              <RotateCcw className="h-3.5 w-3.5" /> Reiniciar simulação
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {porSecretaria.map(({ v, qtd, total }) => (
            <div key={v.id} className="rounded-xl border border-slate-800 bg-ink/50 p-3">
              <p className="break-words text-xs text-slate-400">{v.secretaria}</p>
              <div className="mt-1 flex items-baseline justify-between">
                <motion.span key={total} initial={{ scale: 1.15, color: '#10B981' }} animate={{ scale: 1, color: '#fff' }} className="num text-lg font-bold">
                  {brl(total)}
                </motion.span>
                <span className="num text-xs text-slate-400">{qtd} NF-e{qtd === 1 ? '' : 's'}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Cada NF-e já é o documento fiscal da venda. A fatura do período só reúne as notas de cada órgão para cobrança.
        </p>
      </motion.div>
    </motion.div>
  )
}

function Recibo({ r }: { r: Nota }) {
  const { v } = r
  const data = r.data.toLocaleDateString('pt-BR')
  const hora = r.data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const Row = ({ a, b }: { a: string; b: string }) => (
    <div className="flex justify-between gap-3">
      <span>{a}</span>
      <span className="text-right">{b}</span>
    </div>
  )
  return (
    <div className="relative rounded-b-md bg-[#FBFAF6] px-5 pb-7 pt-5 font-mono text-[11.5px] leading-[1.55] text-slate-800 shadow-2xl">
      <div className="text-center">
        <p className="font-bold">{POSTO.razao.toUpperCase()}</p>
        <p>CNPJ {POSTO.cnpj}</p>
        <p className="mt-2 font-bold">DANFE · NF-e MOD. 55 Nº {String(r.n).padStart(9, '0')}</p>
        <p>
          {data} {hora} · Caixa 01 · Operador: Cícero
        </p>
      </div>
      <div className="my-2 border-t border-dashed border-slate-400" />
      <p className="font-bold">DESTINATÁRIO</p>
      <p>{PREFEITURA.nome}</p>
      <p>CNPJ {PREFEITURA.cnpj}</p>
      <p className="font-bold">ÓRGÃO: {v.secretaria}</p>
      <div className="my-2 border-t border-dashed border-slate-400" />
      <Row a="Ordem" b={ordemDe(r.n)} />
      <Row a="Retirado por" b={v.recebedor} />
      {v.detalhes.map(([a, b]) => (
        <Row key={a} a={a} b={b} />
      ))}
      <div className="my-2 border-t border-dashed border-slate-400" />
      {v.itens.map((i) => (
        <div key={i.nome} className="mb-1">
          <p>
            {i.nome} · CFOP {i.cfop}
          </p>
          <Row a={`${qtdFmt(i)} x ${brl(i.preco)}`} b={brl(i.qtd * i.preco)} />
        </div>
      ))}
      <div className="mt-1 flex justify-between text-[13px] font-bold">
        <span>TOTAL</span>
        <span>{brl(r.total)}</span>
      </div>
      <div className="my-3 rounded border-2 border-slate-800 py-1 text-center text-xs font-bold">
        SIMULAÇÃO — SEM VALOR FISCAL
      </div>
      <p className="text-center text-[10.5px]">Entra na fatura do período deste órgão.</p>
      <div className="mt-6 border-t border-slate-600 pt-1 text-center text-[10.5px]">Conferência de quem retirou</div>
      <p className="mt-2 text-center text-xs text-slate-400">XML enviado ao e-mail do órgão</p>
      {/* serrilhado */}
      <div
        className="absolute inset-x-0 -bottom-2 h-3"
        style={{
          background: 'radial-gradient(circle at 6px 0, transparent 6px, #FBFAF6 6.5px) repeat-x',
          backgroundSize: '12px 12px',
          transform: 'rotate(180deg)',
        }}
      />
    </div>
  )
}
