import { AnimatePresence, motion } from 'framer-motion'
import {
  Building2,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  FileText,
  Gavel,
  Receipt,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { FlowConnector, SlideHeader, rise, stagger } from '../ui'
import { PulsoFluxo } from '../PulsoFluxo'
import type { SlideProps } from './registry'

type Modo = 'antes' | 'depois'

const OPERACAO: Record<Modo, { titulo: string; passos: [string, string][]; conta: string }> = {
  antes: {
    titulo: 'Como a operação era feita',
    passos: [
      ['A compra', 'Comprador ou portador autorizado retira a mercadoria a prazo. O balcão emite uma NFC-e no CNPJ do cliente a cada compra.'],
      ['Durante o mês', 'Compras fracionadas viram um acúmulo de cupons no financeiro, para separar por unidade e conferir.'],
      ['A nota de fechamento', 'Emite-se uma NF-e com CFOP 5.929 citando a chave de cada NFC-e. A mercadoria já saiu nos cupons.'],
      ['A cobrança', 'Essa NF-e segue à empresa ou ao órgão, que confere e paga com base nela.'],
    ],
    conta: 'Exemplo ilustrativo de um mês: 37 vendas geravam 37 NFC-e e mais 1 NF-e que as referenciava.',
  },
  depois: {
    titulo: 'Como a operação passa a ser feita',
    passos: [
      ['A autorização', 'Pedido (empresa) ou requisição (órgão público) vinculado ao centro de custo. É controle interno, sem valor fiscal.'],
      ['A saída', 'O operador confere e emite a NF-e modelo 55 na retirada ou entrega, no CNPJ do cliente.'],
      ['Durante o mês', 'O ERP consolida pedidos e NF-es por cliente e centro de custo.'],
      ['A cobrança', 'Uma fatura relaciona as chaves das NF-es. Ela cobra, mas não é uma nova nota.'],
    ],
    conta: 'O mesmo mês: 37 vendas geram 37 NF-es e a fatura de cobrança, sem documento fiscal referenciando outro.',
  },
}

const ETAPAS: Record<Modo, { icon: typeof Receipt; titulo: string; desc: string; tag: string }[]> = {
  antes: [
    { icon: Receipt, titulo: 'Cupons NFC-e no CNPJ', desc: 'Cada compra fracionada no balcão ou na loja sai em uma NFC-e (mod. 65) com o CNPJ do cliente.', tag: 'Mod. 65' },
    { icon: CalendarRange, titulo: 'Acúmulo no financeiro', desc: 'Dezenas de papéis por cliente são juntados e conferidos no fim do mês.', tag: '30 dias' },
    { icon: FileText, titulo: 'NF-e CFOP 5.929', desc: 'Emite NF-e referenciando as NFC-e já emitidas para o mesmo CNPJ.', tag: 'CFOP 5.929' },
  ],
  depois: [
    { icon: ClipboardList, titulo: 'Pedido ou requisição', desc: 'Autorização digital com itens, limite, recebedor e centro de custo.', tag: 'Controle' },
    { icon: FileText, titulo: 'NF-e modelo 55 na saída', desc: 'Cada retirada ou entrega sai com sua NF-e no CNPJ do cliente.', tag: 'Mod. 55' },
    { icon: Users, titulo: 'Fatura consolidada', desc: 'No fechamento, a cobrança reúne as NF-es de cada cliente e centro de custo.', tag: 'Cobrança' },
  ],
}

export default function SlideComparison(_: SlideProps) {
  const [modo, setModo] = useState<Modo>('antes')
  const [aberto, setAberto] = useState(false)
  const antes = modo === 'antes'
  const tone = antes ? 'danger' : 'ok'

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader
        titulo={
          <>
            O que muda na prática: <span className={antes ? 'text-rose-600' : 'text-emerald-600'}>{antes ? 'o modelo antigo' : 'o novo modelo'}</span>
          </>
        }
        sub={<>Alterne entre os dois cenários e veja o que deixa de valer: juntar cupons <span className="whitespace-nowrap">NFC-e</span> em uma <span className="whitespace-nowrap">NF-e</span> no fim do mês.</>}
      />

      {/* Toggle */}
      <motion.div variants={rise} className="mb-5 flex justify-center">
        <div
          role="tablist"
          aria-label="Cenário do comparativo"
          className="relative inline-flex rounded-2xl bg-slate-200/80 p-1 gap-2"
          onKeyDown={(e) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
            e.preventDefault()
            e.stopPropagation()
            const next: Modo = e.key === 'ArrowLeft' || e.key === 'Home' ? 'antes' : 'depois'
            setModo(next)
            document.getElementById(`tab-${next}`)?.focus()
          }}
        >
          {(
            [
              ['antes', 'Como era (até 13/12)'],
              ['depois', 'Como fica (a partir de 14/12)'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              id={`tab-${k}`}
              role="tab"
              aria-selected={modo === k}
              aria-controls="painel-comparativo"
              tabIndex={modo === k ? 0 : -1}
              onClick={() => setModo(k)}
              className={`relative min-h-11 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors sm:px-5 sm:text-sm ${
                modo === k ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {modo === k && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-sm shadow-slate-900/10"
                  transition={{ duration: 0.25 }}
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={rise}>
        <PulsoFluxo modo={modo} />
      </motion.div>

      {/* Diagrama */}
      <motion.div
        variants={rise}
        id="painel-comparativo"
        role="tabpanel"
        aria-labelledby={`tab-${modo}`}
        className="glass relative overflow-hidden p-5 sm:p-8"
      >
        <div
          className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
            antes ? 'bg-rose-50' : 'bg-emerald-50'
          }`}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={modo}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35 }}
            className="relative mx-auto grid max-w-xl grid-cols-1 items-center gap-2 lg:max-w-none lg:grid-cols-[1fr_72px_1fr_72px_1fr] lg:gap-0"
          >
            {ETAPAS[modo].map((e, i) => (
              <Etapa key={e.titulo} etapa={e} i={i} antes={antes} last={i === 2} tone={tone} />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Selo de bloqueio */}
        <AnimatePresence>
          {antes && (
            <motion.div
              key="selo"
              initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -4 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 16 }}
              className="pointer-events-none relative mx-auto mb-2 mt-9 w-fit"
            >
              <div className="rounded-lg border-[3px] border-rose-600 bg-white/90 px-4 py-2 text-center font-mono text-xs font-extrabold uppercase leading-tight tracking-wider text-rose-600 shadow-lg shadow-rose-600/15">
                NF-e referenciando NFC-e <br className="sm:hidden" />vedada a partir de 14/12/2026
              </div>
            </motion.div>
          )}
          {!antes && (
            <motion.div
              key="ok"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.9 }}
              className="relative mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700 sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4" /> Um documento fiscal por venda, no CNPJ do cliente
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* A operação explicada passo a passo */}
      <motion.section variants={rise} className="mt-8" aria-labelledby="operacao-titulo">
        <h3 id="operacao-titulo" className="text-xl font-bold">
          {OPERACAO[modo].titulo}
        </h3>
        <ol className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
          {OPERACAO[modo].passos.map(([nome, texto], i) => (
            <li key={nome} className={`border-t py-4 ${antes ? 'border-rose-200' : 'border-emerald-200'}`}>
              <p className="text-sm font-bold text-slate-900">
                <span className={`num mr-2 ${antes ? 'text-rose-700' : 'text-emerald-700'}`}>{i + 1}.</span>
                {nome}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{texto}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-slate-500">{OPERACAO[modo].conta}</p>
      </motion.section>

      {/* Alerta jurídico/fiscal */}
      <motion.div
        variants={rise}
        className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-amber-900">
              “E se eu emitir a NFC-e no CPF do comprador e depois a NF-e no CNPJ da empresa ou prefeitura?”
            </h3>
            <p className="mt-1 text-sm text-amber-800">Não faça isso. A NFC-e com CNPJ continua permitida, mas não pode virar NF-e depois. Usar o CPF para contornar a regra cria três problemas.</p>
            <button
              onClick={() => setAberto((v) => !v)}
              aria-expanded={aberto}
              aria-controls="tres-problemas"
              className="toque mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 px-3 py-1.5 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
            >
              {aberto ? 'Ocultar os três problemas' : 'Ver os três problemas'}
              <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${aberto ? 'rotate-180' : ''}`} />
            </button>
            <motion.div
              id="tres-problemas"
              hidden={!aberto}
              initial={false}
              animate={aberto ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
            <ul className="mt-5 grid gap-5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-amber-200">
              {[
                {
                  icon: Receipt,
                  t: 'Duas saídas para uma só venda',
                  d: 'A mesma mercadoria sai em dois documentos fiscais (NFC-e + NF-e): estoque e escrituração em duplicidade e risco de tributo recolhido duas vezes.',
                },
                {
                  icon: Users,
                  t: 'Comprador errado no documento',
                  d: 'A NFC-e diz que quem comprou foi uma pessoa física. O comprador real é o CNPJ: o documento não retrata a operação e fica sujeito a autuação.',
                },
                {
                  icon: Gavel,
                  t: 'Despesa sem comprovação',
                  d: 'Órgão e empresa precisam de documento no próprio CNPJ. Cupom no CPF de quem comprou pode ser glosado na prestação de contas ou recusado no contas a pagar.',
                },
              ].map((x) => (
                <li key={x.t} className="md:px-5 md:first:pl-0 md:last:pr-0">
                  <x.icon className="h-4 w-4 text-amber-700" />
                  <p className="mt-2 text-sm font-semibold text-amber-900">{x.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{x.d}</p>
                </li>
              ))}
            </ul>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Etapa({
  etapa,
  i,
  antes,
  last,
  tone,
}: {
  etapa: (typeof ETAPAS)['antes'][number]
  i: number
  antes: boolean
  last: boolean
  tone: 'danger' | 'ok'
}) {
  const Icon = etapa.icon
  const isFinalBlocked = antes && last
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 + i * 0.22 }}
        className={`relative rounded-2xl border p-4 sm:p-5 ${
          antes ? 'border-rose-200 bg-rose-50' : 'border-emerald-200 bg-emerald-50'
        } ${isFinalBlocked ? 'opacity-70' : ''}`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`grid h-10 w-10 place-items-center rounded-xl ${
              antes ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <span
            className={`num rounded-md px-2 py-0.5 text-xs font-bold ${
              antes ? 'bg-rose-50 text-rose-700' : last ? 'bg-blue-100 text-blue-700' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {etapa.tag}
          </span>
        </div>

        {/* mini-ilustração */}
        {i === 0 && (
          <div className="my-3 flex gap-1.5">
            {[0, 1, 2, 3].map((k) => (
              <motion.div
                key={k}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 + k * 0.12 }}
                className={`h-9 flex-1 rounded-md border border-dashed ${
                  antes ? 'border-rose-300 bg-rose-50' : 'border-emerald-300 bg-emerald-50'
                }`}
              />
            ))}
          </div>
        )}
        {i === 1 && (
          <div className="relative my-3 h-9">
            {[0, 1, 2, 3, 4].map((k) => (
              <motion.div
                key={k}
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: k * 6, opacity: 1 }}
                transition={{ delay: 0.5 + k * 0.08 }}
                className={`absolute top-0 h-9 w-[60%] rounded-md border ${
                  antes ? 'border-rose-300 bg-white' : 'border-emerald-300 bg-white'
                }`}
                style={{ top: k * -1.5 }}
              />
            ))}
          </div>
        )}
        {i === 2 && (
          <div className="relative my-3 flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3">
            {antes ? (
              <Building2 className="h-4 w-4 text-rose-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            )}
            <span className="font-mono text-xs text-slate-500">{antes ? 'NF-e ref. 37 NFC-e' : 'Fatura · 37 NF-es'}</span>
            {antes && <span className="absolute inset-x-2 top-1/2 h-[2px] -rotate-3 bg-rose-600" />}
          </div>
        )}

        <h3 className="text-base font-bold">{etapa.titulo}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">{etapa.desc}</p>
      </motion.div>

      {!last && (
        <>
          <div className="hidden px-2 lg:block">
            <FlowConnector tone={tone} blocked={antes && i === 1} />
          </div>
          <div className="lg:hidden">
            <FlowConnector tone={tone} vertical blocked={antes && i === 1} />
          </div>
        </>
      )}
    </>
  )
}
