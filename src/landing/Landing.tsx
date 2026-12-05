import { useEffect, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Blocks, Cable, Check, Cloud, LifeBuoy, Mail, MessageCircle, Search, Users } from 'lucide-react'
import { Arquiteto } from './Arquiteto'
import { BotaoCopiar } from './BotaoCopiar'
import { Cenarios } from './Cenarios'
import { EMAIL, mailto, MARCA, MENSAGEM_HERO, TELEFONE, whatsapp } from './contato'
import { Escopo } from './Escopo'
import { Faixa } from './Faixa'
import { Formulario } from './Formulario'
import { Portfolio } from './Portfolio'
import { ligarPonteiro } from './ponteiro'
import { Metodo, Progresso, Titulo } from './Rolagem'
import { Marca, Topo } from './Topo'

const PASSOS = [
  { icon: Search, nome: 'Imersão & Diagnóstico', texto: 'Entendemos a operação ou o ambiente antes de escrever uma linha de código ou passar um cabo.' },
  { icon: Blocks, nome: 'Arquitetura Escalável', texto: 'Tecnologia e rede desenhadas já considerando mais usuários, lojas e equipamentos.' },
  { icon: Cable, nome: 'Execução Ponta a Ponta', texto: 'Uma só parceira para unir o software na nuvem à infraestrutura física no local.' },
  { icon: LifeBuoy, nome: 'Suporte & Evolução Contínua', texto: 'Depois da entrega, acompanhamos o uso, corrigimos falhas e planejamos melhorias.' },
]

const FRENTES = [
  { icon: Cloud, nome: 'Software na nuvem', texto: 'Sistemas, plataformas, aplicativos e integrações.', cor: 'bg-blue-50 text-blue-700' },
  { icon: Cable, nome: 'Tecnologia no local', texto: 'Redes, automação comercial e residencial, CFTV e acesso.', cor: 'bg-emerald-50 text-emerald-800' },
]

/** Botão flutuante. Sai de cena onde já há WhatsApp à vista (capa, contato e rodapé), para não cobrir nada. */
function Flutuante() {
  const [recolhido, setRecolhido] = useState(false)
  useEffect(() => {
    const visiveis = new Set<Element>()
    const obs = new IntersectionObserver((itens) => {
      itens.forEach((i) => (i.isIntersecting ? visiveis.add(i.target) : visiveis.delete(i.target)))
      setRecolhido(visiveis.size > 0)
    }, { rootMargin: '0px 0px -40px 0px' })
    document.querySelectorAll('#chamadas, #arquiteto, #contato, footer').forEach((e) => obs.observe(e))
    return () => obs.disconnect()
  }, [])
  return (
      <a href={whatsapp()} target="_blank" rel="noopener noreferrer" aria-label={`Dúvidas? Fale conosco no WhatsApp ${TELEFONE}`} className={`group fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-40 grid ${recolhido ? 'invisible opacity-0' : ''} h-14 w-14 place-items-center rounded-full bg-ok text-white shadow-lg shadow-slate-900/25 transition-all duration-300 hover:scale-105`}>
        <MessageCircle aria-hidden="true" className="h-7 w-7" />
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:block">Dúvidas? Fale conosco</span>
      </a>
  )
}

const rolar = (id: string) => document.getElementById(id)?.scrollIntoView()

export default function Landing() {
  const [filtro, setFiltro] = useState('todos')
  const [interesses, setInteresses] = useState<string[]>([])
  const reduzido = useReducedMotion()
  useEffect(() => ligarPonteiro(), [])
  const { scrollY } = useScroll()
  const recuo = useTransform(scrollY, [0, 700], [0, reduzido ? 0 : 90])

  function irPara(id: string) {
    setFiltro('todos')
    history.replaceState(null, '', `#${id}`)
    // espera o filtro voltar a "Todas" para o destino existir na página
    setTimeout(() => rolar(id), 60)
  }

  return (
    <>
      <Progresso />
      <Topo irPara={irPara} />

      <main>
        <section className="aurora relative flex min-h-[100dvh] flex-col justify-center overflow-hidden pb-10 pt-24 text-center sm:pt-28">
          <motion.div style={{ y: recuo }}>
          <motion.div className="faixa" initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
            <a href="#solucoes" className="pill-badge group">
              <span>Novo: Engenharia Full Stack, Infraestrutura &amp; Automação Inteligente</span>
              <span aria-hidden="true" className="h-4 w-px shrink-0 bg-slate-300" />
              <span aria-hidden="true" className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-slate-100">
                <span className="flex w-16 -translate-x-1/2 transition-transform duration-500 group-hover:translate-x-0">
                  <span className="grid h-8 w-8 place-items-center"><ArrowRight className="h-4 w-4" /></span>
                  <span className="grid h-8 w-8 place-items-center"><ArrowRight className="h-4 w-4" /></span>
                </span>
              </span>
            </a>
            <Titulo como="h1" imediato className="mx-auto mt-7 max-w-5xl text-balance text-3xl font-extrabold sm:text-5xl lg:text-6xl" texto="Soluções digitais e infraestrutura inteligente para escalar o seu negócio e modernizar seus ambientes." />
            <p className="mx-auto mt-5 max-w-2xl text-balance text-base sm:text-lg">
              Um só parceiro para o software na nuvem e para a infraestrutura e a automação no seu endereço.
            </p>
            <div id="chamadas" className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a className="pilula btn-whatsapp ima w-full !px-4 sm:w-auto sm:!px-8" href={whatsapp(MENSAGEM_HERO)} target="_blank" rel="noopener noreferrer">Iniciar Projeto no WhatsApp <ArrowUpRight aria-hidden className="h-5 w-5 shrink-0" /></a>
              <a className="pilula-vazia w-full !px-4 sm:w-auto sm:!px-8" href="#contato">Solicitar Diagnóstico Técnico <ArrowDown aria-hidden className="h-5 w-5 shrink-0" /></a>
            </div>
            <ul className="mx-auto mt-9 grid max-w-4xl gap-3 text-left sm:grid-cols-2">
              {FRENTES.map((f) => (
                <li key={f.nome} className="glass flex items-center gap-4 !rounded-2xl p-4">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${f.cor}`}><f.icon aria-hidden className="h-6 w-6" /></span>
                  <span><strong className="block text-slate-900">{f.nome}</strong><span className="text-sm">{f.texto}</span></span>
                </li>
              ))}
            </ul>
          </motion.div>
          </motion.div>
          <Faixa />
        </section>

        <section id="solucoes" className="scroll-mt-24 border-y border-slate-200 secao">
          <div className="faixa">
            <Titulo className="titulo max-w-4xl" destaque="Do código ao cabo:" texto="oito soluções em três pilares" />
              <p className="mt-4 text-lg font-light text-slate-600">Contrate uma frente ou combine várias em um único projeto.</p>
            
            <Portfolio filtro={filtro} setFiltro={setFiltro} />
          </div>
        </section>

        <Cenarios />

        <section id="escopo" className="scroll-mt-24 secao">
          <div className="faixa">
            <Titulo className="titulo max-w-3xl" destaque="Monte o escopo" texto="da sua solução" />
            <p className="mt-4 max-w-[65ch] text-lg font-light text-slate-600">Escolha as soluções para sua empresa ou residência e envie o resumo pronto.</p>
            <Escopo levarAoFormulario={(v) => { setInteresses(v); rolar('contato') }} />
          </div>
        </section>

        <section id="metodo" className="scroll-mt-24 grade border-y border-slate-200 secao">
          <div className="faixa">
            <Titulo className="titulo max-w-3xl" destaque="Por que escolher" texto="a DataBIT Sistemas" />
            <Metodo passos={PASSOS} />
          </div>
        </section>

        <Arquiteto levarAoFormulario={(v) => { setInteresses(v); rolar('contato') }} />

        <section id="contato" className="scroll-mt-24 secao">
          <div className="faixa grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Titulo className="titulo lg:!text-5xl" texto="Pronto para tirar seu projeto do papel?" />
              <p className="mt-4 text-lg text-slate-600">Fale diretamente com nossa equipe técnica para planejar sistemas, modernizar sua infraestrutura ou automatizar sua empresa e residência.</p>
              <ul className="mt-6 space-y-3 text-slate-800">
                {['Entendemos seu objetivo e o contexto.', 'Avaliamos a necessidade técnica.', 'Combinamos o caminho para uma proposta de escopo.'].map((t) => (
                  <li key={t} className="flex items-start gap-3"><Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ok" />{t}</li>
                ))}
              </ul>
              <div className="mt-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900"><Users aria-hidden="true" className="h-4 w-4" /> Atendimento direto por WhatsApp</p>
                <p className="num mt-1 text-3xl font-extrabold tracking-[-0.03em] text-slate-900">{TELEFONE}</p>
                <a className="btn btn-whatsapp ima mt-4 min-h-12 w-full" href={whatsapp()} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="h-5 w-5" /> Chamar no WhatsApp Agora</a>
              </div>
              <div className="glass mt-4 p-5">
                <p className="text-sm font-semibold text-slate-600">E-mail direto</p>
                <p className="mt-1 break-all text-lg font-extrabold text-slate-900">{EMAIL}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a className="btn-ghost" href={mailto()}><Mail aria-hidden="true" className="h-4 w-4" /> Enviar E-mail</a>
                  <BotaoCopiar texto={EMAIL} rotulo="Copiar E-mail" feito="E-mail copiado!" />
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-700">
                {MARCA.nome} • <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2" href={MARCA.url} target="_blank" rel="noopener noreferrer">{MARCA.dominio}</a>
              </p>
            </div>
            <div className="lg:col-span-7"><Formulario interesses={interesses} setInteresses={setInteresses} /></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white pb-[calc(6rem+env(safe-area-inset-bottom))] pt-10">
        <div className="faixa">
          <Marca />
          <p className="mt-4 max-w-[75ch] text-sm text-slate-600">Engenharia de Software &amp; Produtos Digitais • Infraestrutura, Consultoria &amp; Operação Comercial • Ambientes Inteligentes &amp; Proteção Patrimonial</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-700">
            <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-2" href={MARCA.url} target="_blank" rel="noopener noreferrer">{MARCA.dominio}</a>
            <a className="inline-flex min-h-11 items-center underline underline-offset-2" href={whatsapp()} target="_blank" rel="noopener noreferrer">{TELEFONE}</a>
            <a className="inline-flex min-h-11 items-center break-all underline underline-offset-2" href={mailto()}>{EMAIL}</a>
          </p>
          <p className="text-sm text-slate-700">Aracaju/SE — Atendimento em todo o Brasil</p>
          <p><a className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-700 underline underline-offset-2" href="/ferramentas/">Ferramentas grátis</a></p>
        </div>
      </footer>

      <Flutuante />
    </>
  )
}
