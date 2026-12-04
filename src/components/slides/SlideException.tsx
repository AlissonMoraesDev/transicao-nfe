import { AnimatePresence, motion } from 'framer-motion'
import { AtSign, BadgeCheck, CalendarRange, ClipboardList, CreditCard, Hash, IdCard, Loader2, MapPin, Send, Wallet, XCircle } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { SlideHeader, rise, stagger } from '../ui'
import type { SlideProps } from './registry'

type Cenario = 'ok' | 'erro'

const CADASTRO = {
  ok: {
    razao: 'Prefeitura Municipal de Vale Verde',
    cnpj: '12.345.678/0001-95',
    cnpjStatus: 'Ativo na Receita Federal',
    ie: '9 · Não Contribuinte',
    endereco: 'Praça da Matriz, 100 · Centro · Vale Verde/AL · 57230-000',
    email: 'nfe.compras@valeverde.al.gov.br',
  },
  erro: {
    razao: 'Prefeitura Municipal de Vale Verde',
    cnpj: '12.345.678/0001-95',
    cnpjStatus: 'Ativo na Receita Federal',
    ie: '1 · Contribuinte do ICMS',
    endereco: 'Centro · Vale Verde/AL',
    email: '—',
  },
}

const CHECKS = [
  { icon: IdCard, titulo: 'CNPJ válido e ativo', campo: 'cnpj' as const },
  { icon: Hash, titulo: 'Indicador de IE correto', campo: 'ie' as const },
  { icon: MapPin, titulo: 'Endereço completo + e-mail para XML/DANFE', campo: 'endereco' as const },
]

const FORMAS = [
  {
    icon: ClipboardList,
    titulo: 'Ordem digital numerada',
    texto: 'O órgão autoriza cada compra por sistema ou e-mail institucional: itens ou combustível, quantidade, limite e quem retira.',
  },
  {
    icon: Wallet,
    titulo: 'Cota por órgão e empenho',
    texto: 'Cada secretaria tem saldo próprio ligado ao empenho. O vendedor acompanha o consumo antes de o saldo acabar.',
  },
  {
    icon: CreditCard,
    titulo: 'Identificação de quem retira',
    texto: 'Lista de servidores autorizados na loja e cartão ou tag de frota na bomba reduzem digitação e troca de órgão na nota.',
  },
  {
    icon: CalendarRange,
    titulo: 'Conferência em calendário fixo',
    texto: 'Toda semana, cruzar ordens e NF-es; no fim do período, o órgão atesta e a fatura segue para liquidação.',
  },
]

export default function SlideException(_: SlideProps) {
  const [cenario, setCenario] = useState<Cenario>('ok')
  const [status, setStatus] = useState<'idle' | 'enviando' | 'feito'>('idle')
  const cad = CADASTRO[cenario]
  const okItem = (i: number) => cenario === 'ok' || i === 0

  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const emitir = () => {
    if (status === 'enviando') return
    setStatus('enviando')
    timer.current = window.setTimeout(() => setStatus('feito'), 1300)
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader
        titulo="Como o órgão organiza as ordens de fornecimento"
        sub="Quatro formas de o cliente controlar quem compra, o quê, quanto e em qual órgão, para a fatura fechar sem divergência."
      />

      {/* Formas de organização */}
      <motion.ul variants={stagger} className="grid grid-cols-1 gap-x-10 lg:grid-cols-2">
        {FORMAS.map((f) => (
          <motion.li key={f.titulo} variants={rise} className="flex gap-4 border-t border-slate-800 py-4">
            <f.icon className="mt-1 h-5 w-5 shrink-0 text-emerald-300" />
            <div>
              <h3 className="text-base font-bold">{f.titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{f.texto}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      {/* Cadastro que evita rejeição */}
      <motion.div variants={rise} className="glass mt-5 p-4 sm:p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">Cadastro que evita rejeição</h3>
            <p className="text-sm text-slate-400">Confira 3 dados do órgão antes da venda, para a NF-e não travar no caixa.</p>
          </div>
          <div className="inline-flex max-w-full rounded-xl border border-slate-800 bg-ink/60 p-1 text-xs font-semibold">
            {(['ok', 'erro'] as const).map((c) => (
              <button
                key={c}
                aria-pressed={cenario === c}
                onClick={() => {
                  window.clearTimeout(timer.current)
                  setCenario(c)
                  setStatus('idle')
                }}
                className={`toque rounded-lg px-3 py-1.5 ${
                  cenario === c ? (c === 'ok' ? 'bg-emerald-500/20 text-emerald-200' : 'bg-red-500/20 text-red-200') : 'text-slate-400'
                }`}
              >
                {c === 'ok' ? 'Cadastro correto' : 'Cadastro com falhas'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <ul className="space-y-3">
            {CHECKS.map((c, i) => {
              const ok = okItem(i)
              return (
                <motion.li
                  key={c.titulo + cenario}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`flex gap-3 rounded-xl border p-3.5 ${
                    ok ? 'border-emerald-500/25 bg-emerald-500/[0.05]' : 'border-red-500/30 bg-red-500/[0.06]'
                  }`}
                >
                  <span className={`num grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm font-bold ${ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {c.titulo}
                      <span className="sr-only">{ok ? ': correto' : ': com falha'}</span>
                    </p>
                    {i === 1 && (
                      <p className="mt-1 text-xs text-slate-400">
                        Prefeituras e órgãos públicos geralmente são <b className="text-sky-300">Não Contribuintes — Indicador 9</b>, sem IE informada.
                      </p>
                    )}
                    {!ok && (
                      <p className="mt-1 text-xs font-medium text-red-300">
                        {i === 1 ? 'Indicador 1 exige IE válida — a SEFAZ rejeita a nota.' : 'Faltam o logradouro, o CEP e o e-mail que recebe o XML.'}
                      </p>
                    )}
                  </div>
                </motion.li>
              )
            })}
          </ul>

          {/* Ficha + emissão */}
          <div className="ficha rounded-xl border border-slate-800 bg-ink/60 p-3 sm:p-4">
            <h4 className="text-sm font-semibold text-white">Cadastro do cliente no ERP</h4>
            <dl className="mt-3 space-y-2 text-sm">
              <Campo k="Razão social" v={[cad.razao]} livre />
              <Campo k="CNPJ" v={[cad.cnpj, cad.cnpjStatus]} ok />
              <Campo k="Indicador IE" v={[cad.ie]} ok={okItem(1)} />
              <Campo k="Endereço" v={cad.endereco.split(' · ')} ok={okItem(2)} />
              <Campo k="E-mail XML" v={cad.email.split(/(?<=@)/)} junto ok={okItem(2)} icon />
            </dl>
            <button onClick={emitir} aria-disabled={status === 'enviando'} className="btn-primary mt-4 w-full aria-disabled:cursor-wait aria-disabled:opacity-60">
              {status === 'enviando' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Simular emissão da NF-e (mod. 55)
            </button>
            <div role="status">
            <AnimatePresence mode="wait">
              {status === 'feito' && (
                <motion.div
                  key={cenario}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-sm ${
                    cenario === 'ok' ? 'bg-emerald-500/10 text-emerald-200' : 'bg-red-500/10 text-red-200'
                  }`}
                >
                  {cenario === 'ok' ? <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                  {cenario === 'ok'
                    ? 'Simulação: SEFAZ 100, uso da NF-e autorizado. Na venda real, entregue o DANFE e envie o XML para nfe.compras@valeverde.al.gov.br.'
                    : 'Simulação: NF-e rejeitada por falha no cadastro do destinatário. Corrija o indicador de IE, complete endereço e e-mail e emita de novo.'}
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/** Cada trecho do valor quebra inteiro: CNPJ, CEP e domínio do e-mail nunca se partem no meio. */
function Campo({ k, v, ok, icon, junto, livre }: { k: string; v: string[]; ok?: boolean; icon?: boolean; junto?: boolean; livre?: boolean }) {
  return (
    <div className="campo border-b border-slate-800/70 pb-2 last:border-0">
      <dt className="text-xs text-slate-400">{k}</dt>
      <dd className={`min-w-0 break-words font-mono text-xs ${ok === undefined ? 'text-slate-200' : ok ? 'text-emerald-300' : 'text-red-300'}`}>
        {icon && <AtSign className="mr-1 inline h-3 w-3 align-[-0.125em]" aria-hidden />}
        {v.map((p, i) => (
          <Fragment key={i}>
            {i > 0 && (junto ? <wbr /> : ' ')}
            <span className={livre ? '' : 'inline-block max-w-full'}>
              {p}
              {!junto && i < v.length - 1 && ' ·'}
            </span>
          </Fragment>
        ))}
      </dd>
    </div>
  )
}
