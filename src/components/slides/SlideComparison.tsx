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
import type { SlideProps } from './registry'

type Modo = 'antes' | 'depois'

const OPERACAO: Record<Modo, { titulo: string; passos: [string, string][]; conta: string }> = {
  antes: {
    titulo: 'Como a operação era feita',
    passos: [
      ['A venda', 'O servidor autorizado abastece ou retira a mercadoria a prazo. O caixa emite uma NFC-e no CNPJ do órgão a cada venda.'],
      ['Durante o mês', 'Os cupons se acumulam. No fechamento, o financeiro separa por órgão e confere com as autorizações.'],
      ['A nota de fechamento', 'Emite-se uma NF-e com CFOP 5.929 citando a chave de cada NFC-e. A mercadoria já saiu nos cupons.'],
      ['A cobrança', 'Essa NF-e segue ao órgão, que atesta e paga com base nela.'],
    ],
    conta: 'Exemplo ilustrativo de um mês: 37 vendas geravam 37 NFC-e e mais 1 NF-e que as referenciava.',
  },
  depois: {
    titulo: 'Como a operação passa a ser feita',
    passos: [
      ['A autorização', 'O órgão emite a ordem de fornecimento: itens, limite, empenho e quem retira.'],
      ['A venda', 'O caixa confere a ordem e emite a NF-e modelo 55 no ato, no CNPJ do órgão. Não há cupom para converter.'],
      ['Durante o mês', 'Ordens e NF-es são conciliadas com frequência, sem deixar divergência para o fechamento.'],
      ['A cobrança', 'Uma fatura por órgão relaciona as chaves das NF-es. Ela cobra, mas não é uma nova nota.'],
    ],
    conta: 'O mesmo mês: 37 vendas geram 37 NF-es e 1 fatura de cobrança, sem documento fiscal referenciando outro.',
  },
}

const ETAPAS: Record<Modo, { icon: typeof Receipt; titulo: string; desc: string; tag: string }[]> = {
  antes: [
    { icon: Receipt, titulo: 'Cupons NFC-e no CNPJ', desc: 'Cada venda a prazo, na pista ou na loja, sai em uma NFC-e (mod. 65) com o CNPJ do cliente.', tag: 'Mod. 65' },
    { icon: CalendarRange, titulo: 'Acúmulo no fim do mês', desc: 'O financeiro junta dezenas de cupons por cliente para conferir com as autorizações.', tag: '30 dias' },
    { icon: FileText, titulo: 'NF-e CFOP 5.929', desc: 'Emite NF-e referenciando as NFC-e já emitidas para o mesmo CNPJ.', tag: 'CFOP 5.929' },
  ],
  depois: [
    { icon: ClipboardList, titulo: 'Ordem de fornecimento', desc: 'O órgão autoriza itens, quantidade, limite e quem retira antes da venda.', tag: 'Controle' },
    { icon: FileText, titulo: 'NF-e modelo 55 no ato', desc: 'Cada venda gera sua NF-e no CNPJ do órgão, com ordem e empenho informados.', tag: 'Mod. 55' },
    { icon: Users, titulo: 'Fatura por órgão', desc: 'No fechamento, a cobrança reúne as NF-es de cada órgão para conferência e pagamento.', tag: 'Cobrança' },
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
            O que muda na prática: <span className={antes ? 'text-red-400' : 'text-emerald-400'}>{antes ? 'o modelo antigo' : 'o novo modelo'}</span>
          </>
        }
        sub={<>Alterne entre os dois cenários e veja o que deixa de valer: juntar cupons <span className="whitespace-nowrap">NFC-e</span> em uma <span className="whitespace-nowrap">NF-e</span> no fim do mês.</>}
      />

      {/* Toggle */}
      <motion.div variants={rise} className="mb-5 flex justify-center">
        <div
          role="tablist"
          aria-label="Cenário do comparativo"
          className="glass relative inline-flex !rounded-2xl p-1.5"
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
              className={`relative rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors sm:px-5 sm:text-sm ${
                modo === k ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {modo === k && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`absolute inset-0 rounded-xl ring-1 ${
                    k === 'antes' ? 'bg-red-500/20 ring-red-500/50' : 'bg-emerald-500/20 ring-emerald-500/50'
                  }`}
                  transition={{ duration: 0.25 }}
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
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
            antes ? 'bg-red-500/[0.04]' : 'bg-emerald-500/[0.05]'
          }`}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={modo}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35 }}
            className="relative grid items-center gap-2 md:grid-cols-[1fr_72px_1fr_72px_1fr] md:gap-0"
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
              <div className="rounded-lg border-[3px] border-red-500 bg-ink/80 px-4 py-2 text-center font-mono text-xs font-extrabold uppercase leading-tight tracking-wider text-red-400 shadow-[0_8px_30px_-10px_rgba(239,68,68,.7)]">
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
              className="relative mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4" /> Um documento fiscal por venda, no CNPJ do órgão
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
            <li key={nome} className={`border-t py-4 ${antes ? 'border-red-500/30' : 'border-emerald-500/30'}`}>
              <p className="text-sm font-bold text-white">
                <span className={`num mr-2 ${antes ? 'text-red-300' : 'text-emerald-300'}`}>{i + 1}.</span>
                {nome}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{texto}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-slate-400">{OPERACAO[modo].conta}</p>
      </motion.section>

      {/* Alerta jurídico/fiscal */}
      <motion.div
        variants={rise}
        className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-300">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-amber-100">
              “E se eu emitir a NFC-e no CPF do servidor e depois a NF-e no CNPJ da prefeitura?”
            </h3>
            <p className="mt-1 text-sm text-amber-200/80">Não faça isso. A NFC-e com CNPJ continua permitida, mas não pode virar NF-e depois. Usar o CPF para contornar a regra cria três problemas.</p>
            <button
              onClick={() => setAberto((v) => !v)}
              aria-expanded={aberto}
              aria-controls="tres-problemas"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 px-3 py-1.5 text-sm font-semibold text-amber-100 transition-colors hover:bg-amber-500/10"
            >
              {aberto ? 'Ocultar os três problemas' : 'Ver os três problemas'}
              <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${aberto ? 'rotate-180' : ''}`} />
            </button>
            <div
              id="tres-problemas"
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${aberto ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
            <div className={`min-h-0 overflow-hidden transition-[visibility] duration-300 ${aberto ? 'visible' : 'invisible'}`} aria-hidden={!aberto}>
            <ul className="mt-5 grid gap-5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-amber-500/20">
              {[
                {
                  icon: Receipt,
                  t: 'Duas saídas para uma só venda',
                  d: 'A mesma mercadoria sai em dois documentos fiscais (NFC-e + NF-e): estoque e escrituração em duplicidade e risco de tributo recolhido duas vezes.',
                },
                {
                  icon: Users,
                  t: 'Comprador errado no documento',
                  d: 'A NFC-e diz que quem comprou foi uma pessoa física. O comprador real é o CNPJ — o documento não retrata a operação e fica sujeito a autuação.',
                },
                {
                  icon: Gavel,
                  t: 'Prestação de contas rejeitada',
                  d: 'Na liquidação da despesa pública, o órgão precisa de documento fiscal no próprio CNPJ. Cupom no CPF de servidor é glosado pelo controle interno e pelo Tribunal de Contas.',
                },
              ].map((x) => (
                <li key={x.t} className="md:px-5 md:first:pl-0 md:last:pr-0">
                  <x.icon className="h-4 w-4 text-amber-300" />
                  <p className="mt-2 text-sm font-semibold text-amber-50">{x.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{x.d}</p>
                </li>
              ))}
            </ul>
            </div>
            </div>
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
          antes ? 'border-red-500/25 bg-red-500/[0.05]' : 'border-emerald-500/25 bg-emerald-500/[0.05]'
        } ${isFinalBlocked ? 'opacity-70' : ''}`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`grid h-10 w-10 place-items-center rounded-xl ${
              antes ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300'
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <span
            className={`num rounded-md px-2 py-0.5 text-xs font-bold ${
              antes ? 'bg-red-500/10 text-red-300' : last ? 'bg-blue-500/15 text-blue-300' : 'bg-emerald-500/10 text-emerald-300'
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
                  antes ? 'border-red-400/40 bg-red-400/10' : 'border-emerald-400/40 bg-emerald-400/10'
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
                  antes ? 'border-red-400/40 bg-slate-900' : 'border-emerald-400/40 bg-slate-900'
                }`}
                style={{ top: k * -1.5 }}
              />
            ))}
          </div>
        )}
        {i === 2 && (
          <div className="relative my-3 flex h-9 items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-3">
            {antes ? (
              <Building2 className="h-4 w-4 text-red-300/70" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            <span className="font-mono text-xs text-slate-400">{antes ? 'NF-e ref. 37 NFC-e' : 'Fatura · 37 NF-es'}</span>
            {antes && <span className="absolute inset-x-2 top-1/2 h-[2px] -rotate-3 bg-red-500/80" />}
          </div>
        )}

        <h3 className="text-base font-bold">{etapa.titulo}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">{etapa.desc}</p>
      </motion.div>

      {!last && (
        <>
          <div className="hidden px-2 md:block">
            <FlowConnector tone={tone} blocked={antes && i === 1} />
          </div>
          <div className="md:hidden">
            <FlowConnector tone={tone} vertical blocked={antes && i === 1} />
          </div>
        </>
      )}
    </>
  )
}
