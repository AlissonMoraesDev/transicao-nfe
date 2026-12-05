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
    titulo: 'Pedido ou requisição numerada',
    texto: 'O cliente autoriza cada compra por sistema ou e-mail corporativo: itens, quantidade, limite e quem recebe.',
  },
  {
    icon: Wallet,
    titulo: 'Limite por centro de custo',
    texto: 'Cada filial, obra ou secretaria tem limite de crédito ou saldo de empenho próprio, acompanhado antes de estourar.',
  },
  {
    icon: CreditCard,
    titulo: 'Identificação de quem recebe',
    texto: 'Lista de compradores e portadores autorizados, com aceite na retirada ou na entrega, evita lançar na unidade errada.',
  },
  {
    icon: CalendarRange,
    titulo: 'Conferência em calendário fixo',
    texto: 'Toda semana, cruzar pedidos e NF-es; no fim do período, o cliente confere e a fatura segue para pagamento.',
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
        titulo="Venda avulsa com NF-e na hora"
        sub="Compra pontual, à vista ou a prazo, em que a empresa exige a nota na retirada ou entrega: emita direto a NF-e 55 expressa, no PDV ou na retaguarda, sem passar pela NFC-e."
      />


      {/* Cadastro que evita rejeição */}
      <motion.div variants={rise} className="glass p-4 sm:p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">Prevenção de rejeição</h3>
            <p className="text-sm text-slate-500">Valide 3 dados do cliente antes da venda, para a NF-e não travar no caixa.</p>
          </div>
          <div className="inline-flex max-w-full rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold gap-2">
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
                  cenario === c ? (c === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800') : 'text-slate-500'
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
                    ok ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
                  }`}
                >
                  <span className={`num grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white shadow-sm ${ok ? 'bg-blue-600 shadow-blue-600/20' : 'bg-rose-600 shadow-rose-600/20'}`}>
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {c.titulo}
                      <span className="sr-only">{ok ? ': correto' : ': com falha'}</span>
                    </p>
                    {i === 1 && (
                      <p className="mt-1 text-xs text-slate-500">
                        1 Contribuinte, 2 Isento ou 9 Não Contribuinte. Prefeituras e prestadores de serviço sem IE em geral são <b className="text-blue-700">Indicador 9</b>.
                      </p>
                    )}
                    {!ok && (
                      <p className="mt-1 text-xs font-medium text-rose-700">
                        {i === 1 ? 'Indicador 1 exige IE válida — a SEFAZ rejeita a nota.' : 'Faltam o logradouro, o CEP e o e-mail que recebe o XML.'}
                      </p>
                    )}
                  </div>
                </motion.li>
              )
            })}
          </ul>

          {/* Ficha + emissão */}
          <div className="ficha rounded-xl border border-slate-200 bg-slate-100/80 p-3 sm:p-4">
            <h4 className="text-sm font-semibold text-slate-900">Cadastro do cliente no ERP</h4>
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
                    cenario === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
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

      <h3 className="mb-3 mt-8 text-lg font-bold">E para quem compra todo mês: como organizar pedidos</h3>
      <motion.ul variants={stagger} className="grid grid-cols-1 gap-x-10 lg:grid-cols-2">
        {FORMAS.map((f) => (
          <motion.li key={f.titulo} variants={rise} className="flex gap-4 border-t border-slate-200 py-4">
            <f.icon className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <h3 className="text-base font-bold">{f.titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.texto}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  )
}

/** Cada trecho do valor quebra inteiro: CNPJ, CEP e domínio do e-mail nunca se partem no meio. */
function Campo({ k, v, ok, icon, junto, livre }: { k: string; v: string[]; ok?: boolean; icon?: boolean; junto?: boolean; livre?: boolean }) {
  return (
    <div className="campo border-b border-slate-200/70 pb-2 last:border-0">
      <dt className="text-xs text-slate-500">{k}</dt>
      <dd className={`min-w-0 break-words font-mono text-xs ${ok === undefined ? 'text-slate-700' : ok ? 'text-emerald-700' : 'text-rose-700'}`}>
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
