import React, { type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import { Mail, MessageCircle } from 'lucide-react'
import { EMAIL, mailto, MARCA, TELEFONE, whatsapp } from '../landing/contato'
import { Marca } from '../landing/Topo'
import '../fonts.css'
import '../index.css'
import '../landing/landing.css'
import './ferramentas.css'

const INICIO = import.meta.env.DEV ? '/landing.html' : '/'
const MENSAGEM = 'Olá! Usei as ferramentas gratuitas da DataBIT Sistemas e quero conversar sobre um projeto.'
const LINK = 'inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-slate-700 hover:text-slate-900'

function Topo() {
  return (
    <header className="px-2 pt-[env(safe-area-inset-top)]">
      <div className="glass-nav flex min-h-16 flex-wrap items-center justify-between gap-x-4 py-1">
        <Marca />
        <nav aria-label="Principal" className="flex items-center gap-2">
          <a className={LINK} href={INICIO}>Início</a>
          <a className={LINK} href="/ferramentas/">Ferramentas</a>
        </nav>
      </div>
    </header>
  )
}

type Chamada = { titulo?: string; mensagem?: string }

function Convite({ titulo = 'Quer estruturar o Wi-Fi da sua empresa?', mensagem = MENSAGEM }: Chamada) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="!mt-0 !text-2xl">{titulo}</h2>
      <p className="mt-3 max-w-[65ch]">A DataBIT Sistemas desenvolve sistemas e integrações e cuida de infraestrutura de TI, redes e segurança eletrônica.</p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <a className="btn pilula btn-whatsapp" href={whatsapp(mensagem)} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden className="h-5 w-5" /> WhatsApp {TELEFONE}
        </a>
        <a className="pilula-vazia" href={mailto('Contato pelas ferramentas gratuitas', mensagem)}>
          <Mail aria-hidden className="h-5 w-5" /> Enviar e-mail
        </a>
      </div>
    </div>
  )
}

function Rodape({ convidar }: { convidar: boolean }) {
  return (
    <>
      {convidar && <section aria-label="Contato" className="faixa pb-16"><Convite titulo="Precisa de algo sob medida?" /></section>}
      <footer className="border-t border-slate-200 bg-white pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-10">
        <div className="faixa">
          <Marca />
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2" href={INICIO}>{MARCA.dominio}</a>
            <a className="inline-flex min-h-11 items-center underline underline-offset-2" href={whatsapp(MENSAGEM)} target="_blank" rel="noopener noreferrer">{TELEFONE}</a>
            <a className="inline-flex min-h-11 items-center break-all underline underline-offset-2" href={mailto()}>{EMAIL}</a>
          </p>
          <p className="text-sm">Aracaju/SE — Atendimento em todo o Brasil</p>
        </div>
      </footer>
    </>
  )
}

/** O texto das páginas é HTML estático (para busca); o React monta só o cabeçalho, a ferramenta e o rodapé. */
export function montar(ferramenta?: ReactNode) {
  const em = (id: string, conteudo: ReactNode) => ReactDOM.createRoot(document.getElementById(id)!).render(<React.StrictMode>{conteudo}</React.StrictMode>)
  em('topo', <Topo />)
  if (ferramenta) em('ferramenta', ferramenta)
  // páginas com guia põem o convite junto da dica de rede; as demais, antes do rodapé
  const aqui = document.getElementById('convite')
  if (aqui) em('convite', <Convite titulo={aqui.dataset.titulo} mensagem={aqui.dataset.mensagem} />)
  em('rodape', <Rodape convidar={!aqui} />)
}
