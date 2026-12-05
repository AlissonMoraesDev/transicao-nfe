import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Ban, CalendarRange, CheckCircle2, FileCheck2, ShoppingCart, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { SlideHeader, rise, stagger } from '../ui'
import { SeletorSegmento } from '../SeletorSegmento'
import { PERFIS, brl, totalVenda, type Perfil } from '../../data/content'
import { SLIDES, type SlideProps } from './registry'

const MOMENTOS = [
  {
    icon: ShoppingCart,
    titulo: 'No ato da compra',
    local: 'Balcão, venda externa ou expedição',
    equipe: 'Vendedor, operador de PDV ou expedidor',
    antes: 'Informou o CNPJ, saía um cupom NFC-e para virar NF-e depois.',
    acoes: [
      'Identificar o cliente (CNPJ) e o centro de custo ou setor.',
      'Lançar o pedido interno e conferir itens, limite e quem recebe.',
      'Cliente faturado vai direto para a NF-e 55, emitida antes da saída, com aceite do recebedor.',
    ],
  },
  {
    icon: CalendarRange,
    titulo: 'Durante o período',
    local: 'Acúmulo organizado no sistema',
    equipe: 'Financeiro / administrativo',
    antes: 'Cupons e papéis soltos acumulavam até o fim do mês.',
    acoes: [
      'Cada nova retirada ou entrega gera sua NF-e, ligada ao pedido e ao mesmo centro de custo.',
      'O sistema soma as notas em aberto por cliente e setor.',
      'Conferir limite de crédito ou saldo de empenho e resolver divergências toda semana.',
    ],
  },
  {
    icon: FileCheck2,
    titulo: 'No encerramento',
    local: 'Fechamento quinzenal ou mensal',
    equipe: 'Financeiro / contas a receber',
    antes: 'Emitia-se uma NF-e 5.929 citando cada cupom. Vedado a partir de 14/12/2026.',
    acoes: [
      'Selecionar o cliente e o setor ou secretaria.',
      'Conferir a soma das NF-es do período.',
      'Emitir 1 fatura de cobrança com as chaves de acesso e enviar para pagamento ou liquidação.',
    ],
  },
]

export default function SlideWorkflow({ segmento, setSegmento, go }: SlideProps) {
  const [ativo, setAtivo] = useState(0)
  const passos = useRef<(HTMLButtonElement | null)[]>([])
  const perfil = PERFIS.find((p) => p.id === segmento) ?? PERFIS[0]
  const m = MOMENTOS[ativo]

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader titulo="Sua operação em 3 momentos" sub="Escolha o segmento e toque em um momento: o que deixa de valer e como operar agora." />
      <motion.div variants={rise}>
        <SeletorSegmento valor={perfil.id} onChange={setSegmento} />
      </motion.div>

      <motion.div variants={rise} className="relative mb-6">
        <div className="absolute bottom-8 left-[23px] top-8 w-0.5 bg-slate-200 md:hidden">
          <motion.div className="h-full w-full origin-top bg-blue-600" initial={false} animate={{ scaleY: ativo / 2 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} />
        </div>
        <div className="absolute left-[16.6%] right-[16.6%] top-6 hidden h-0.5 bg-slate-200 md:block">
          <motion.div className="h-full w-full origin-left bg-blue-600" initial={false} animate={{ scaleX: ativo / 2 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} />
        </div>
        <div className="relative flex flex-col gap-2 md:grid md:grid-cols-3 md:gap-2">
          {MOMENTOS.map((p, i) => {
            const on = i === ativo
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
                  animate={{ scale: on ? 1.12 : 1 }}
                  className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                    i <= ativo ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/25' : 'border-slate-300 bg-white text-slate-500 group-hover:border-blue-300'
                  }`}
                >
                  <p.icon className="h-5 w-5" />
                </motion.span>
                <span className="flex flex-col md:items-center">
                  <span className={`text-base font-extrabold tracking-tight md:mt-3 ${on ? 'text-slate-900' : 'text-slate-500'}`}>{p.titulo}</span>
                  <span className="text-xs text-slate-500">{p.local}</span>
                </span>
              </button>
            )
          })}
        </div>
      </motion.div>

      <motion.div variants={rise} className="glass overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${ativo}-${perfil.id}`}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="grid grid-cols-[minmax(0,1fr)] gap-6 p-4 sm:p-6 md:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
          >
            <div>
              <div className="flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                <Ban className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <p className="text-sm text-rose-800">
                  <b className="block font-bold">Antes (deixa de valer)</b>
                  {m.antes}
                </p>
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight">Como operar agora</h3>
              <p className="mt-2 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                <UserRound className="h-3.5 w-3.5 shrink-0" /> Responsável: {m.equipe}
              </p>
              <ul className="mt-4 space-y-3">
                {m.acoes.map((a) => (
                  <li key={a} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                    {a}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => {
                  if (ativo === 2) return go(SLIDES.findIndex((s) => s.id === 'encerramento'))
                  passos.current[ativo + 1]?.focus()
                  setAtivo(ativo + 1)
                }}
                className="btn-ghost mt-6"
              >
                {ativo === 2 ? 'Ver o encerramento na prática' : `Próximo momento: ${MOMENTOS[ativo + 1].titulo}`}
                <ArrowRight aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <Exemplo momento={ativo} perfil={perfil} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

function Exemplo({ momento, perfil }: { momento: number; perfil: Perfil }) {
  const v = perfil.vendas[0]
  if (momento === 0)
    return (
      <div className="self-start rounded-xl border border-dashed border-slate-300 bg-white p-4 font-mono text-xs leading-relaxed text-slate-700 shadow-lg shadow-slate-900/5">
        <p className="mb-3 inline-block rounded-md bg-blue-100 px-2 py-0.5 font-sans font-bold text-blue-800">NF-e · Modelo 55 · exemplo</p>
        <p>Dest.: {perfil.cliente}</p>
        <p>CNPJ {v.cnpj}</p>
        {v.itens.map((i) => (
          <p key={i.nome}>
            {i.nome} · CFOP {i.cfop}
          </p>
        ))}
        <p className="mt-3 rounded-lg bg-slate-100 p-3">
          {v.ref} · {v.unidade} · Recebido por {v.recebedor}
        </p>
      </div>
    )
  return (
    <div className="self-start overflow-hidden rounded-xl border border-slate-200 bg-slate-100/80">
      <p className="border-b border-slate-200 px-4 py-2.5 text-xs text-slate-600">
        {momento === 1 ? 'Em aberto no período' : 'Pronto para faturar'} · {perfil.cliente}
      </p>
      <ul>
        {perfil.vendas.map((x, i) => (
          <li key={x.id} className="flex justify-between gap-3 border-b border-slate-200 px-4 py-3 text-sm last:border-0">
            <span className="min-w-0 break-words text-slate-700">
              {x.unidade}
              <span className="block text-xs text-slate-600">{momento === 1 ? `${i + 2} NF-es em aberto` : '1 fatura com as chaves'}</span>
            </span>
            <span className="num shrink-0 font-bold text-slate-900">{brl(totalVenda(x) * (i + 2))}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
