import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Code2, Compass, Home, Mail, MessageCircle, Network, Plug, ShieldCheck, Smartphone, Store, type LucideIcon } from 'lucide-react'
import { INTERESSES, mailto, TELEFONE, whatsapp } from './contato'

/** Um ícone para cada item de INTERESSES, na mesma ordem: escopo e formulário usam os mesmos nomes. */
const ICONES: LucideIcon[] = [Code2, Smartphone, Plug, Network, Compass, Store, Home, ShieldCheck]

/** Destino comum: a opção marcada, a contagem e o item no resumo se movem com o mesmo tempo e a mesma curva. */
const JUNTOS = { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }

const ETAPAS = [
  ['Diagnóstico Técnico', 'Visita ou reunião para entender a operação e o ambiente.'],
  ['Arquitetura & Projeto', 'Desenho da solução, prioridades e escopo.'],
  ['Implantação & Suporte', 'Entrega, testes, orientação de uso e acompanhamento.'],
]

export function Escopo({ levarAoFormulario }: { levarAoFormulario: (interesses: string[]) => void }) {
  const [sel, setSel] = useState<string[]>([])
  const escolhidos = INTERESSES.map((nome, i) => ({ nome, icon: ICONES[i] })).filter((m) => sel.includes(m.nome))
  const mensagem = `Olá! Montei este escopo na página da DataBIT Sistemas:\n\n${escolhidos.map((m) => `• ${m.nome}`).join('\n')}\n\nGostaria de conversar sobre o projeto.`

  return (
    <>
    <p className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 font-semibold text-blue-900">Selecione 1 ou mais soluções abaixo para gerar seu escopo personalizado.</p>
    <div className="mt-5 grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
      <h3 id="precisa" className="mb-3 text-xl font-bold">O que você precisa</h3>
      <div role="group" aria-labelledby="precisa" className="grid grid-cols-2 gap-2 sm:gap-3">
        {INTERESSES.map((nome, i) => {
          const m = { nome, icon: ICONES[i] }
          const on = sel.includes(nome)
          return (
            <button key={m.nome} type="button" aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== m.nome) : [...sel, m.nome])}
              className={`relative flex min-h-24 flex-col items-start gap-2 rounded-2xl border p-3 text-left text-sm font-semibold sm:flex-row sm:items-center sm:gap-4 sm:p-4 sm:text-base transition-[background-color,border-color,transform] duration-[250ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${on ? 'border-tech bg-blue-50 text-slate-900' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl sm:h-12 sm:w-12 ${on ? 'bg-tech text-white' : 'bg-slate-100 text-slate-700'}`}><m.icon className="h-6 w-6" /></span>
              <span className="min-w-0 flex-1 break-words">{m.nome}</span>
              <span className={`absolute right-3 top-3 grid h-6 w-6 shrink-0 place-items-center rounded-full border sm:static ${on ? 'border-ok bg-ok text-white' : 'border-slate-300'}`}>{on && <motion.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={JUNTOS}><Check className="h-3.5 w-3.5" /></motion.span>}</span>
            </button>
          )
        })}
      </div>
      {/* Celular: o envio acompanha as opções (proximidade). A margem à direita deixa lugar para o botão flutuante. */}
      {sel.length > 0 && (
        <a className="btn btn-whatsapp sticky bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30 mr-[4.25rem] mt-3 flex min-h-14 shadow-lg shadow-slate-900/20 lg:hidden" href={whatsapp(mensagem)} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden className="h-5 w-5 shrink-0" /> Enviar {sel.length} no WhatsApp
        </a>
      )}
      </div>

      <aside className="glass self-start !rounded-3xl p-6 sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
        <h3 className="text-xl font-bold">Seu escopo pronto</h3>
        <div className="mt-3 rounded-xl bg-slate-100/80 p-4">
        <p className="text-sm text-slate-600" aria-live="polite">
          {sel.length ? (
            <motion.span key={sel.length} className="inline-block font-semibold text-slate-900" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={JUNTOS}>
              {sel.length} {sel.length === 1 ? 'solução selecionada' : 'soluções selecionadas'}
            </motion.span>
          ) : 'Seu escopo aparece aqui.'}
        </p>
        <ul className="mt-3 flex min-h-11 flex-wrap gap-2">
          <AnimatePresence mode="popLayout">
            {escolhidos.map((m) => (
              <motion.li layout key={m.nome} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={JUNTOS} className="flex items-center gap-2 rounded-full bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white">
                <m.icon className="h-4 w-4" /> {m.nome}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        </div>
        <ol className="mt-5 space-y-4 border-t border-slate-200 pt-5">
          {ETAPAS.map(([nome, texto], i) => (
            <li key={nome} className="flex gap-3">
              <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-900">{i + 1}</span>
              <span><strong className="block text-slate-900">{nome}</strong><span className="text-sm text-slate-600">{texto}</span></span>
            </li>
          ))}
        </ol>
        {sel.length ? (
          <>
            <a className="btn btn-whatsapp mt-6 min-h-12 w-full" href={whatsapp(mensagem)} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5" /> Enviar Esse Escopo no WhatsApp
            </a>
            <a className="btn-primary mt-3 min-h-12 w-full" href={mailto('Solicitação de Projeto - DataBIT Sistemas', mensagem)}>
              <Mail aria-hidden className="h-5 w-5" /> Enviar Escopo por E-mail
            </a>
            <button type="button" className="btn-ghost mt-3 w-full" onClick={() => levarAoFormulario(escolhidos.map((m) => m.nome))}>
              Levar para o formulário de orçamento
            </button>
          </>
        ) : (
          <button type="button" disabled className="btn btn-whatsapp mt-6 min-h-12 w-full"><MessageCircle className="h-5 w-5" /> Enviar Esse Escopo no WhatsApp</button>
        )}
        <p className="num mt-3 text-center text-sm text-slate-600">WhatsApp {TELEFONE}</p>
      </aside>
    </div>
    </>
  )
}
