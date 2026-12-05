import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleCheck, Lock, Mail, MessageCircle, Pencil } from 'lucide-react'
import { BotaoCopiar } from './BotaoCopiar'
import { INTERESSES, mailto, whatsapp } from './contato'

function mascara(v: string) {
  let d = v.replace(/\D/g, '')
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2) // número colado com +55
  d = d.slice(0, 11)
  if (d.length < 3) return d && `(${d}`
  const corte = d.length > 10 ? 7 : 6
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${d.length > corte ? `-${d.slice(corte)}` : ''}`
}

type Campo = 'objetivo' | 'nome' | 'empresa' | 'telefone' | 'email'

const OBJETIVOS = ['Criar um sistema ou aplicativo', 'Integrar sistemas', 'Organizar rede e infraestrutura', 'Automatizar loja ou residência', 'Segurança eletrônica', 'Consultoria ou suporte', 'Outro assunto']

const ETAPAS: { nome: string; texto: string; campos: Campo[] }[] = [
  { nome: 'Seu contato', texto: 'Conte quem está à frente. Os detalhes vêm na próxima etapa.', campos: ['objetivo', 'nome', 'email', 'telefone'] },
  { nome: 'Seu projeto', texto: 'Onde ele acontece e o que você precisa.', campos: ['empresa'] },
]

const VALIDA: Record<Campo, (v: string) => string> = {
  objetivo: (v) => (v ? '' : 'Escolha o objetivo do contato.'),
  nome: (v) => (v.trim().length < 2 ? 'Informe seu nome.' : ''),
  empresa: (v) => (v.trim().length < 2 ? 'Informe a empresa, o condomínio ou a residência.' : ''),
  telefone: (v) => (/^[1-9]\d{9,10}$/.test(v.replace(/\D/g, '')) ? '' : 'Informe o DDD e o número, com 8 ou 9 dígitos.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Informe um e-mail válido, como nome@dominio.com.br.'),
}

const TEXTOS: [Campo, string, string, string, string][] = [
  ['nome', 'Nome completo', 'text', 'name', 'Como podemos chamar você'],
  ['empresa', 'Empresa ou Condomínio/Residência', 'text', 'organization', 'Onde o projeto será feito'],
  ['telefone', 'WhatsApp / Telefone', 'tel', 'tel-national', '(99) 99999-9999'],
  ['email', 'Seu e-mail', 'email', 'email', 'nome@dominio.com.br'],
]

export function Formulario({ interesses, setInteresses }: { interesses: string[]; setInteresses: (v: string[]) => void }) {
  const [dados, setDados] = useState({ objetivo: '', nome: '', empresa: '', telefone: '', email: '', mensagem: '' })
  const [etapa, setEtapa] = useState(0)
  const titulo = useRef<HTMLHeadingElement>(null)
  const mudou = useRef(false)
  const [visto, setVisto] = useState<Partial<Record<Campo, boolean>>>({})
  const [pronto, setPronto] = useState(false)
  const sucesso = useRef<HTMLDivElement>(null)

  const valores: Record<Campo, string> = dados
  const erro = (c: Campo) => (visto[c] ? VALIDA[c](valores[c]) : '')

  useEffect(() => {
    if (!pronto) return
    sucesso.current?.focus({ preventScroll: true })
    sucesso.current?.scrollIntoView({ block: 'nearest' })
  }, [pronto])

  useEffect(() => {
    if (!mudou.current || pronto) return
    titulo.current?.focus({ preventScroll: true })
    titulo.current?.closest('form')?.scrollIntoView({ block: 'nearest' })
  }, [etapa, pronto])

  const irEtapa = (n: number) => {
    mudou.current = true
    setEtapa(n)
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { campos } = ETAPAS[etapa]
    setVisto((v) => ({ ...v, ...Object.fromEntries(campos.map((c) => [c, true])) }))
    const falha = campos.find((c) => VALIDA[c](valores[c]))
    if (falha) (e.currentTarget.elements.namedItem(falha) as HTMLElement).focus()
    else if (etapa === 0) irEtapa(1)
    else setPronto(true)
  }

  const resumo = [
    'Olá! Gostaria de uma proposta da DataBIT Sistemas.',
    '',
    `Objetivo: ${dados.objetivo}`,
    `Nome: ${dados.nome.trim()}`,
    `Empresa / local: ${dados.empresa.trim()}`,
    `Telefone: ${dados.telefone}`,
    `E-mail: ${dados.email.trim()}`,
    `Soluções de interesse: ${interesses.length ? interesses.join('; ') : 'a definir'}`,
    ...(dados.mensagem.trim() ? [`Necessidade: ${dados.mensagem.trim()}`] : []),
  ].join('\n')

  if (pronto)
    return (
      <motion.div ref={sucesso} tabIndex={-1} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass h-full p-5 outline-none sm:p-8">
        <CircleCheck className="h-11 w-11 text-ok" />
        <h3 className="mt-3 text-2xl font-extrabold">Solicitação pronta, {dados.nome.trim().split(' ')[0]}. Falta enviar.</h3>
        <p className="mt-2 text-slate-600">Escolha um canal. A mensagem abre preenchida e só é enviada quando você confirmar.</p>
        <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-slate-100/80 p-4 font-sans text-sm text-slate-700">{resumo}</pre>
        <div className="mt-5 grid gap-3">
          <a className="btn btn-whatsapp min-h-12" href={whatsapp(resumo)} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-5 w-5" /> Enviar Solicitação pelo WhatsApp
          </a>
          <a className="btn-primary min-h-12" href={mailto('Solicitação de Projeto - DataBIT Sistemas', resumo)}>
            <Mail className="h-5 w-5" /> Disparar por E-mail
          </a>
          <div className="grid gap-3 sm:grid-cols-2">
            <BotaoCopiar texto={resumo} rotulo="Copiar texto completo" />
            <button type="button" className="btn-ghost" onClick={() => { setPronto(false); irEtapa(0) }}>
              <Pencil className="h-4 w-4" /> Editar dados
            </button>
          </div>
        </div>
      </motion.div>
    )

  const props = (c: Campo) => ({
    id: c,
    name: c,
    required: true,
    'aria-invalid': !!erro(c),
    'aria-describedby': erro(c) ? `${c}-erro` : undefined,
    onBlur: () => valores[c] && setVisto((v) => ({ ...v, [c]: true })),
    className: 'campo min-h-14',
  })
  const aviso = (c: Campo) => erro(c) && <p id={`${c}-erro`} className="mt-1 text-sm font-medium text-rose-700">{erro(c)}</p>

  const texto = (c: Campo) => {
    const [, rotulo, tipo, auto, exemplo] = TEXTOS.find((t) => t[0] === c)!
    return (
      <div className={c === 'empresa' || c === 'nome' ? 'sm:col-span-2' : ''}>
        <label htmlFor={c} className="text-sm font-semibold text-slate-800">{rotulo}</label>
        <input
          {...props(c)}
          type={tipo}
          autoComplete={auto}
          placeholder={exemplo}
          inputMode={c === 'telefone' ? 'tel' : c === 'email' ? 'email' : undefined}
          maxLength={c === 'telefone' ? 20 : 100}
          value={dados[c]}
          onChange={(e) => setDados({ ...dados, [c]: c === 'telefone' ? mascara(e.target.value) : e.target.value })}
        />
        {aviso(c)}
      </div>
    )
  }

  return (
    <form noValidate onSubmit={enviar} className="glass h-full !rounded-3xl p-5 sm:p-8">
      <div aria-hidden className="grid grid-cols-2 gap-2">
        {ETAPAS.map((x, i) => (
          <span key={x.nome} className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <motion.span className="block h-full origin-left bg-blue-600" initial={false} animate={{ scaleX: i <= etapa ? 1 : 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} />
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-600">Etapa {etapa + 1} de {ETAPAS.length} · {ETAPAS[etapa].nome}</p>
      <h3 ref={titulo} tabIndex={-1} className="mt-3 text-2xl font-extrabold outline-none sm:text-3xl">Vamos conversar sobre seu projeto.</h3>
      <p className="mt-2 text-slate-600">{ETAPAS[etapa].texto}</p>

      <motion.div key={etapa} initial={mudou.current ? { opacity: 0, x: etapa ? 24 : -24 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
        {etapa === 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="objetivo" className="text-sm font-semibold text-slate-800">Qual é o objetivo do contato?</label>
              <div className="relative">
                <select {...props('objetivo')} className="campo min-h-14 appearance-none pr-11" value={dados.objetivo} onChange={(e) => setDados({ ...dados, objetivo: e.target.value })}>
                  <option value="">Selecione uma opção</option>
                  {OBJETIVOS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 mt-[3px] h-5 w-5 -translate-y-1/2 text-slate-600" />
              </div>
              {aviso('objetivo')}
            </div>
            {texto('nome')}
            {texto('email')}
            {texto('telefone')}
          </div>
        ) : (
          <div className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2">{texto('empresa')}</div>
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-slate-800">Soluções de interesse (marque quantas quiser)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {INTERESSES.map((o) => {
            const on = interesses.includes(o)
            return (
              <label key={o} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-tech ${on ? 'border-tech bg-blue-50 text-blue-900' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => setInteresses(on ? interesses.filter((x) => x !== o) : INTERESSES.filter((x) => x === o || interesses.includes(x)))} />
                <span className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${on ? 'border-tech bg-tech text-white' : 'border-slate-400'}`}>{on && <Check className="h-3 w-3" />}</span>
                {o}
              </label>
            )
          })}
        </div>
      </fieldset>

      <label htmlFor="mensagem" className="mt-5 block text-sm font-semibold text-slate-800">Descreva brevemente sua ideia ou necessidade</label>
      <textarea id="mensagem" className="campo py-3" rows={3} maxLength={800} value={dados.mensagem} onChange={(e) => setDados({ ...dados, mensagem: e.target.value })} placeholder="Ex.: preciso de um sistema de pedidos e de rede e câmeras na loja" />

          </div>
        )}
      </motion.div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        {etapa > 0 && (
          <button type="button" className="btn-ghost min-h-14 sm:px-6" onClick={() => irEtapa(0)}>
            <ArrowLeft aria-hidden className="h-5 w-5" /> Voltar
          </button>
        )}
        <button type="submit" className="btn btn-primary group min-h-14 flex-1 text-base">
          {etapa === 0 ? 'Continuar' : 'Revisar e enviar solicitação'}
          <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
      <p className="mt-4 flex items-start justify-center gap-2 text-sm text-slate-600"><Lock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> Esta página não armazena seus dados. Eles seguem apenas pela mensagem que você enviar.</p>
    </form>
  )
}
