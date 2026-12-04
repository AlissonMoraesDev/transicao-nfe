import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Ban, CheckCircle2, ClipboardCheck, FileCheck2, ShoppingCart, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { SlideHeader, rise, stagger } from '../ui'
import { PREFEITURA } from '../../data/content'
import type { SlideProps } from './registry'

const PASSOS = [
  {
    icon: ClipboardCheck,
    titulo: 'Autorização',
    local: 'No órgão',
    equipe: 'Gestor de compras ou frota do órgão',
    acoes: [
      'Emitir a ordem de fornecimento numerada: órgão, itens e quem está autorizado a retirar.',
      'Definir o limite de quantidade ou valor e vincular o empenho.',
      'Enviar a ordem ao vendedor por meio digital, antes da venda.',
    ],
  },
  {
    icon: ShoppingCart,
    titulo: 'Venda',
    local: 'Pista, loja ou caixa',
    equipe: 'Vendedor, frentista ou operador de caixa',
    acoes: [
      'Conferir ordem válida, itens, saldo e quem está retirando (no combustível, a placa).',
      'Emitir a NF-e (modelo 55) no ato, no CNPJ do órgão, com o CFOP de venda de cada item.',
      'Informar ordem, empenho e quem retirou nos Dados Adicionais e enviar o XML.',
    ],
  },
  {
    icon: FileCheck2,
    titulo: 'Faturamento',
    local: 'Por órgão',
    equipe: 'Financeiro / contas a receber',
    acoes: [
      'Conciliar as ordens emitidas com as NF-es autorizadas no período.',
      'Emitir uma fatura de cobrança para cada órgão, com a relação das chaves de acesso.',
      'Enviar para atesto e liquidação junto com o empenho.',
    ],
  },
]

const GRUPOS = [
  { sec: 'Secretaria Municipal de Saúde', qtd: 14, total: 8_412.37 },
  { sec: 'Secretaria Municipal de Educação', qtd: 22, total: 15_906.48 },
  { sec: 'Secretaria de Obras e Infraestrutura', qtd: 9, total: 9_671.05 },
]

export default function SlideWorkflow(_: SlideProps) {
  const [ativo, setAtivo] = useState(0)
  const passos = useRef<(HTMLButtonElement | null)[]>([])

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader
        titulo="Da ordem à fatura em 3 passos"
        sub="Toque ou clique em um passo para ver o que fazer e quem é o responsável."
      />

      {/* Timeline */}
      <motion.div variants={rise} className="relative mb-6">
        {/* Linha de progresso: vertical no celular, horizontal a partir de md */}
        <div className="absolute bottom-8 left-[23px] top-8 w-0.5 bg-slate-800 md:hidden">
          <motion.div
            className="h-full w-full origin-top bg-gradient-to-b from-tech to-ok"
            initial={false}
            animate={{ scaleY: ativo / 2 }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
        <div className="absolute left-[16.6%] right-[16.6%] top-6 hidden h-0.5 bg-slate-800 md:block">
          <motion.div
            className="h-full w-full origin-left bg-gradient-to-r from-tech to-ok"
            initial={false}
            animate={{ scaleX: ativo / 2 }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
        <div className="relative flex flex-col gap-1 md:grid md:grid-cols-3 md:gap-2">
          {PASSOS.map((p, i) => {
            const on = i === ativo
            const passed = i < ativo
            return (
              <button
                key={p.titulo}
                ref={(el) => {
                  passos.current[i] = el
                }}
                aria-current={on ? 'step' : undefined}
                onClick={() => setAtivo(i)}
                className="group flex min-h-16 flex-row items-center gap-4 text-left transition-transform active:scale-[0.98] md:flex-col md:gap-0 md:text-center"
              >
                <motion.span
                  animate={{ scale: on ? 1.08 : 1 }}
                  className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 transition-colors ${
                    on
                      ? 'border-ok bg-[#0d2a27] text-emerald-300 shadow-[0_0_30px_-6px_rgba(16,185,129,.7)]'
                      : passed
                        ? 'border-tech bg-[#12213f] text-sky-300'
                        : 'border-slate-700 bg-slate-900 text-slate-400 group-hover:border-slate-500'
                  }`}
                >
                  <p.icon className="h-5 w-5" />
                </motion.span>
                <span className="flex flex-col md:items-center">
                <span className="num text-xs font-semibold uppercase tracking-wider text-slate-400 md:mt-2">Passo {i + 1}</span>
                <span className={`text-sm font-bold sm:text-base ${on ? 'text-white' : 'text-slate-400'}`}>{p.titulo}</span>
                <span className="text-xs text-slate-400">{p.local}</span>
                </span>
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Detalhe */}
      <motion.div variants={rise} className="glass overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={ativo}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-[minmax(0,1fr)] gap-6 p-4 sm:p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
          >
            <div>
              <h3 className="text-2xl font-bold">{PASSOS[ativo].titulo}</h3>
              <p className="mt-2 inline-flex items-center gap-2 rounded-lg bg-slate-800/80 px-2.5 py-1 text-xs text-slate-300">
                <UserRound className="h-3.5 w-3.5 shrink-0" /> {PASSOS[ativo].local} · Responsável: {PASSOS[ativo].equipe}
              </p>
              <ul className="mt-5 space-y-3">
                {PASSOS[ativo].acoes.map((a, i) => (
                  <motion.li
                    key={a}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.1 }}
                    className="flex gap-3 text-sm leading-relaxed text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                    {a}
                  </motion.li>
                ))}
              </ul>
              {ativo < 2 && (
                <button
                  onClick={() => {
                    // este botão some na troca; o foco vai para o passo aberto
                    passos.current[ativo + 1]?.focus()
                    setAtivo(ativo + 1)
                  }}
                  className="btn-ghost mt-6 text-xs"
                >
                  Ver passo {ativo + 2}: {PASSOS[ativo + 1].titulo}
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div>{ativo === 0 ? <VisualOrdem /> : ativo === 1 ? <VisualNfe /> : <VisualFatura />}</div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

function VisualOrdem() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-800 bg-ink/60 p-4">
        <p className="text-xs text-slate-400">Ordem de fornecimento OF-04521</p>
        <p className="mt-1 font-semibold text-white">Secretaria Municipal de Educação</p>
        <p className="num font-mono text-xs text-slate-400">Galão de água 20 L · até 20 un · retira: Maria das Graças</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-red-500/30 bg-red-500/[0.06] p-4">
          <Ban className="h-5 w-5 text-red-400" />
          <p className="mt-2 text-sm font-semibold text-red-200">Sem ordem válida</p>
          <p className="text-xs text-red-300/80">Não vende na conta do órgão</p>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <p className="mt-2 text-sm font-semibold text-emerald-200">Ordem conferida</p>
          <p className="text-xs text-emerald-300/80">Segue para a NF-e</p>
        </div>
      </div>
    </div>
  )
}

function VisualNfe() {
  return (
    <div className="rounded-xl border border-blue-500/30 bg-ink/70 p-4 font-mono text-xs leading-relaxed text-slate-300">
      <p className="mb-3 inline-block rounded-md bg-blue-500/15 px-2 py-0.5 font-sans font-bold text-blue-300">
        NF-e · Modelo 55 · exemplo ilustrativo
      </p>
      <p>CFOP 5.405 (exemplo)</p>
      <p>Dest.: {PREFEITURA.nome}</p>
      <p>CNPJ {PREFEITURA.cnpj} · indIEDest 9 · Consumidor final</p>
      <p className="mt-1">Galão de água 20 L ........ 15 un</p>
      <div className="mt-3 rounded-lg border border-slate-700 bg-slate-900/70 p-3">
        <p className="font-sans font-semibold uppercase tracking-wide text-slate-400">Dados adicionais (infCpl)</p>
        <p className="mt-1">
          Ordem OF-04521 · Sec. Educação · Retirado por Maria das Graças Lima · Empenho nº 2026NE000874.
        </p>
      </div>
    </div>
  )
}

function VisualFatura() {
  const total = GRUPOS.reduce((s, g) => s + g.total, 0)
  const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-ink/60">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
        <span>Faturas do período · 14/12 a 31/12/2026</span>
        <span>uma por órgão</span>
      </div>
      <table className="w-full text-sm">
        <caption className="sr-only">Exemplo de faturas do período por órgão</caption>
        <thead>
          <tr className="text-left text-xs text-slate-400">
            <th scope="col" className="px-4 py-2 font-medium">Órgão</th>
            <th scope="col" className="px-2 py-2 text-right font-medium">NF-es</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Fatura</th>
          </tr>
        </thead>
        <tbody>
          {GRUPOS.map((g) => (
            <tr key={g.sec} className="border-t border-slate-800/70">
              <th scope="row" className="px-4 py-2.5 text-left font-normal text-slate-200">{g.sec}</th>
              <td className="num px-2 py-2.5 text-right text-slate-400">{g.qtd}</td>
              <td className="num px-4 py-2.5 text-right font-semibold text-white">{moeda(g.total)}</td>
            </tr>
          ))}
          <tr className="border-t border-slate-700 bg-slate-900/60">
            <th scope="row" className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400">Total conferido</th>
            <td className="num px-2 py-2.5 text-right text-slate-300">{GRUPOS.reduce((s, g) => s + g.qtd, 0)}</td>
            <td className="num px-4 py-2.5 text-right font-bold text-emerald-300">{moeda(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
