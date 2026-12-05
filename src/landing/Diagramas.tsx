import { useState } from 'react'
import { motion } from 'framer-motion'
import { Blinds, Lightbulb, RotateCcw, Snowflake, Unplug } from 'lucide-react'

const rotulo = <p className="text-xs font-medium text-slate-600">Exemplo ilustrativo</p>
const caixa = 'mt-4 rounded-xl bg-slate-100/80 p-4'
const acao = 'min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50'

const RESPOSTA = ['HTTP 201 Created', '{', '  "pedido": "exemplo-104",', '  "crm": "atualizado",', '  "pagamento": "pendente"', '}']

function Terminal() {
  const [vez, setVez] = useState(0)
  return (
    <div className={caixa}>
      <pre className="min-h-40 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800">
        <span className="text-blue-700">POST /pedidos</span>
        {RESPOSTA.map((l, i) => (
          <motion.span key={`${vez}-${i}`} className="block whitespace-pre" initial={vez ? { opacity: 0, x: -6 } : false} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08, duration: 0.25 }}>{l}</motion.span>
        ))}
      </pre>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {rotulo}
        <button type="button" className={`${acao} flex items-center gap-2`} onClick={() => setVez(vez + 1)}><RotateCcw aria-hidden className="h-4 w-4" /> Reenviar requisição</button>
      </div>
    </div>
  )
}

function DoisLinks() {
  const [caiu, setCaiu] = useState(false)
  const links = [
    { nome: 'Link principal', y: 24, ativo: !caiu },
    { nome: 'Segundo link', y: 96, ativo: caiu },
  ]
  return (
    <div className={caixa}>
      <svg viewBox="0 0 320 120" width="320" height="120" className="h-auto w-full max-w-md" aria-hidden>
        {links.map((l) => (
          <g key={l.nome}>
            <path d={`M92 ${l.y} C160 ${l.y} 160 60 228 60`} fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray={l.ativo ? undefined : '3 9'} stroke={l.ativo ? '#2563EB' : '#94A3B8'} />
            <rect x="4" y={l.y - 18} width="88" height="36" rx="9" fill="#fff" stroke={l.ativo ? '#2563EB' : '#CBD5E1'} strokeWidth="2" />
            <text x="48" y={l.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">{l.nome}</text>
          </g>
        ))}
        <rect x="228" y="36" width="88" height="48" rx="10" fill="#0F172A" />
        <text x="272" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">Sua rede</text>
      </svg>
      <p role="status" className="mt-2 text-sm font-semibold text-slate-900">{caiu ? 'Principal fora: o segundo link assumiu.' : 'Tráfego pelo link principal.'}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {rotulo}
        <button type="button" aria-pressed={caiu} className={`${acao} flex items-center gap-2`} onClick={() => setCaiu(!caiu)}><Unplug aria-hidden className="h-4 w-4" /> Simular queda do principal</button>
      </div>
    </div>
  )
}

const COMODOS = [['Sala', Lightbulb], ['Quarto', Snowflake], ['Varanda', Blinds]] as const

function Casa() {
  const [ligados, setLigados] = useState<string[]>(['Sala'])
  return (
    <div className={caixa}>
      <div role="group" aria-label="Painel de exemplo da casa inteligente" className="grid grid-cols-3 gap-2">
        {COMODOS.map(([nome, Icone]) => {
          const on = ligados.includes(nome)
          return (
            <button key={nome} type="button" role="switch" aria-checked={on} onClick={() => setLigados(on ? ligados.filter((x) => x !== nome) : [...ligados, nome])}
              className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-[background-color,border-color,color,transform] active:scale-[0.97] ${on ? 'border-emerald-600 bg-white text-slate-900' : 'border-slate-200 bg-white/60 text-slate-600'}`}>
              <Icone aria-hidden className={`h-6 w-6 ${on ? 'text-ok' : 'text-slate-500'}`} />
              {nome}
              <span aria-hidden className={`flex h-4 w-8 rounded-full p-0.5 ${on ? 'bg-ok' : 'bg-slate-300'}`}><span className={`h-3 w-3 rounded-full bg-white transition-transform ${on ? 'translate-x-4' : ''}`} /></span>
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap justify-between gap-2">{rotulo}<p role="status" className="text-xs font-semibold text-slate-800">{ligados.length} de 3 ligados</p></div>
    </div>
  )
}

export const DIAGRAMAS = { api: Terminal, rede: DoisLinks, casa: Casa }
