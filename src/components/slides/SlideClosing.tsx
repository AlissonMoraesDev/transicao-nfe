import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Combine, FileCheck2, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SlideHeader, rise, stagger } from '../ui'
import { SeletorSegmento } from '../SeletorSegmento'
import { EMITENTE, PERFIS, brl, type Perfil } from '../../data/content'
import type { SlideProps } from './registry'

const COMPRAS = [
  { dia: '03', pedido: 104, nfe: 4521, valor: 1_284.5 },
  { dia: '08', pedido: 118, nfe: 4570, valor: 642.3 },
  { dia: '15', pedido: 142, nfe: 4633, valor: 2_190 },
  { dia: '22', pedido: 169, nfe: 4702, valor: 875.8 },
  { dia: '29', pedido: 187, nfe: 4764, valor: 1_016.4 },
]
const TOTAL = COMPRAS.reduce((s, c) => s + c.valor, 0)

const REGRAS = [
  ['Zero NF-e sobre cupom', 'Cliente faturado não recebe NFC-e para trocar depois, nem cupom no CPF de quem retira.'],
  ['Cada saída com NF-e e centro de custo', 'O pedido interno organiza; a NF-e 55 acompanha a mercadoria, separada por secretaria, obra, loja ou setor.'],
  ['1 fechamento = 1 fatura', 'Uma cobrança por centro de custo, relacionando as chaves das NF-es. Ela cobra; não é uma nova nota.'],
]

type Fase = 'aberto' | 'juntando' | 'pronto'

export default function SlideClosing({ segmento, setSegmento }: SlideProps) {
  const perfil = PERFIS.find((p) => p.id === segmento) ?? PERFIS[0]
  const unidade = perfil.vendas[0]
  const [fase, setFase] = useState<Fase>('aberto')
  const [destinos, setDestinos] = useState<{ x: number; y: number }[]>([])
  const reduzido = useReducedMotion()
  const cartoes = useRef<(HTMLLIElement | null)[]>([])
  const alvo = useRef<HTMLDivElement>(null)
  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const reabrir = () => {
    window.clearTimeout(timer.current)
    setFase('aberto')
  }

  const encerrar = () => {
    if (fase !== 'aberto') return
    const mostrar = () => {
      setFase('pronto')
      if (window.matchMedia('(max-width: 1023px)').matches) alvo.current?.scrollIntoView({ block: 'start', behavior: reduzido ? 'auto' : 'smooth' })
    }
    if (reduzido) return mostrar()
    // Cada cartão viaja até o centro do documento de destino
    const a = alvo.current!.getBoundingClientRect()
    setDestinos(
      cartoes.current.map((el) => {
        const r = el!.getBoundingClientRect()
        return { x: a.left + a.width / 2 - (r.left + r.width / 2), y: a.top + Math.min(a.height / 2, 220) - (r.top + r.height / 2) }
      }),
    )
    setFase('juntando')
    timer.current = window.setTimeout(mostrar, 950)
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <SlideHeader titulo="O encerramento: 5 compras, 1 fatura" sub="Cada compra já saiu com sua NF-e. No fechamento, o financeiro junta as cinco em uma única cobrança." />
      <motion.div variants={rise}>
        <SeletorSegmento
          valor={perfil.id}
          onChange={(id: Perfil['id']) => {
            reabrir()
            setSegmento(id)
          }}
          disabled={fase === 'juntando'}
        />
      </motion.div>

      <motion.div variants={rise} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <h3 className="mb-3 text-lg font-bold">Compras do período · {unidade.unidade}</h3>
          <ul className="space-y-2">
            {COMPRAS.map((c, i) => (
              <motion.li
                key={c.pedido}
                ref={(el) => {
                  cartoes.current[i] = el
                }}
                initial={false}
                animate={
                  fase === 'juntando'
                    ? { x: destinos[i]?.x ?? 0, y: destinos[i]?.y ?? 0, scale: 0.7, rotate: (i - 2) * 3, opacity: [1, 1, 0] }
                    : { x: 0, y: 0, scale: 1, rotate: 0, opacity: fase === 'pronto' ? 0.55 : 1 }
                }
                transition={fase === 'juntando' ? { duration: 0.85, delay: i * 0.05, ease: [0.6, 0, 0.2, 1] } : { type: 'spring', stiffness: 260, damping: 28 }}
                className="relative z-10 flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-md shadow-slate-900/5"
              >
                <span className="num text-3xl font-extrabold tracking-tight text-slate-900">
                  {c.dia}
                  <span className="sr-only"> do mês</span>
                </span>
                <span className="min-w-0 flex-1 font-mono text-xs text-slate-600">
                  {perfil.documento} {c.pedido}
                  <span className="block">NF-e {c.nfe}</span>
                </span>
                <span className="num font-bold text-slate-900">{brl(c.valor)}</span>
              </motion.li>
            ))}
          </ul>
          {fase === 'pronto' ? (
            <button onClick={reabrir} className="btn-ghost mt-4 w-full">
              <RotateCcw className="h-4 w-4" /> Reabrir o período
            </button>
          ) : (
            <button onClick={encerrar} aria-disabled={fase === 'juntando'} className="btn-primary mt-4 w-full !py-3.5 text-base">
              <Combine className="h-5 w-5" /> Simular encerramento e emitir a fatura
            </button>
          )}
        </div>

        <div ref={alvo} className="min-h-[420px] scroll-mt-3">
          <p role="status" className="sr-only">
            {fase === 'pronto' ? `Simulação: fatura única de ${brl(TOTAL)} com 5 NF-es.` : ''}
          </p>
          <AnimatePresence mode="wait">
            {fase === 'pronto' ? (
              <motion.article
                key="fatura"
                initial={{ opacity: 0, scale: 0.9, y: 28 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-blue-600/15 sm:p-7"
              >
                <h3 className="flex items-center gap-2 text-lg font-extrabold">
                  <FileCheck2 className="h-5 w-5 text-blue-600" /> Fatura de cobrança consolidada
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-600">
                  {EMITENTE.razao} → {perfil.cliente} · CNPJ {unidade.cnpj}
                </p>
                <p className="num mt-4 text-[clamp(2.25rem,9vw,4rem)] font-extrabold leading-none tracking-[-0.03em] text-slate-900">{brl(TOTAL)}</p>
                <p className="mt-1 text-sm text-slate-600">Soma das 5 NF-es modelo 55, cada uma com seu CFOP de venda (ex.: 5.102 ou 5.405). Sem 5.929.</p>
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-100/80 p-4 font-mono text-xs leading-relaxed text-slate-700">
                  <p className="font-sans font-bold text-slate-900">Informações preenchidas automaticamente</p>
                  <p className="mt-1">
                    Ref. NF-es nº {COMPRAS.map((c) => c.nfe).join(', ')} (chaves de acesso relacionadas) · {perfil.documento === 'Requisição' ? 'Requisições' : 'Pedidos'} nº {COMPRAS.map((c) => c.pedido).join(', ')} · Setor: {unidade.unidade}
                  </p>
                </div>
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> Simulação · NF-es autorizadas · fatura pronta para pagamento ou empenho
                </p>
              </motion.article>
            ) : (
              <motion.div key="vazio" exit={{ opacity: 0 }} className="grid h-full min-h-[420px] place-items-center rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center">
                <div>
                  <p aria-hidden className="num text-7xl font-extrabold tracking-[-0.05em] text-slate-300">5→1</p>
                  <p className="mt-2 text-sm text-slate-600">A fatura única aparece aqui.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.section variants={rise} aria-labelledby="regras" className="mt-10">
        <h3 id="regras" className="text-2xl font-extrabold tracking-tight">3 regras de ouro do encerramento</h3>
        <ol className="mt-4 grid gap-x-8 md:grid-cols-3">
          {REGRAS.map(([t, d], i) => (
            <li key={t} className="border-t-2 border-slate-900 py-4">
              <span className="num block text-6xl font-extrabold tracking-[-0.05em] text-blue-600">0{i + 1}</span>
              <p className="mt-2 text-base font-bold text-slate-900">{t}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </motion.section>
    </motion.div>
  )
}
