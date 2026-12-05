import { useState } from 'react'
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion'
import { ArrowUpRight, Check, ChevronDown, MessageCircle } from 'lucide-react'
import { Titulo } from './Rolagem'
import { TELEFONE, whatsapp } from './contato'

// Cenários ILUSTRATIVOS: não são clientes nem projetos entregues. Não incluir percentuais ou resultados.
const CENARIOS = [
  {
    id: 'saas', filtro: 'SaaS & ERP', selo: 'SaaS, ERP e escalas', cor: 'bg-blue-100 text-blue-900', segmento: 'Varejo com vários turnos',
    titulo: 'Plataforma de gestão operacional, PDV e escalas',
    desafio: 'Planilhas espalhadas, falhas no fechamento de caixa e controle de ponto sem ligação com o PDV.',
    solucao: 'Sistema em nuvem com painel gerencial e aplicativo, ligado aos equipamentos da loja.',
    entregas: ['Painel web gerencial', 'Aplicativo para a equipe', 'Integração com Smart POS e impressoras térmicas', 'Leitura do relógio de ponto biométrico'],
    tags: ['Node.js', 'React / Next.js', 'PostgreSQL', 'React Native'],
    cta: 'Quero algo assim', mensagem: 'plataforma de gestão, PDV e escalas',
  },
  {
    id: 'automacao', filtro: 'Automação Comercial', selo: 'Automação comercial', cor: 'bg-emerald-100 text-emerald-900', segmento: 'Postos de combustíveis e lojas',
    titulo: 'Automação de pista, medição de tanques e frente de caixa',
    desafio: 'Atendimento lento na pista e na loja, falhas de comunicação com os concentradores das bombas e estoque dos tanques conferido à mão.',
    solucao: 'Sistema de gestão, concentradores e terminais de pagamento implantados como um conjunto.',
    entregas: ['Sistema comercial integrado às bombas', 'Leitura automática dos tanques', 'Terminais POS na pista', 'Treinamento da equipe'],
    tags: ['ERP & PDV', 'Telemetria', 'Smart POS', 'ESC/POS'],
    cta: 'Solicitar avaliação', mensagem: 'automação de pista e frente de caixa',
  },
  {
    id: 'infra', filtro: 'Infraestrutura & Redes', selo: 'Infraestrutura de TI e redes', cor: 'bg-slate-200 text-slate-900', segmento: 'Escritórios e operações que não podem parar',
    titulo: 'Rede corporativa com dois links e VLANs',
    desafio: 'Quedas de internet que param as vendas e o escritório; visitantes, câmeras e servidores na mesma rede.',
    solucao: 'Rede reorganizada em segmentos, com um segundo link que assume quando o principal cai.',
    entregas: ['Rack e cabeamento organizados', 'VLANs separando visitantes, câmeras e servidores', 'Troca automática entre links', 'Acesso remoto para acompanhar a rede'],
    tags: ['Load balance', 'Switches L2/L3', 'VLAN & firewall', 'Servidores'],
    cta: 'Projetar minha rede', mensagem: 'rede corporativa com dois links e VLANs',
  },
  {
    id: 'smarthome', filtro: 'Smart Home & CFTV', selo: 'Smart home e segurança', cor: 'bg-amber-100 text-amber-900', segmento: 'Residências e condomínios',
    titulo: 'Automação residencial, CFTV IP e controle de acesso',
    desafio: 'Luz, clima, portões e câmeras em aplicativos diferentes, com falhas de Wi-Fi e pontos sem cobertura.',
    solucao: 'Uma rede que cobre o imóvel inteiro e um controle centralizado de cenas, câmeras e acessos.',
    entregas: ['Wi-Fi mesh em todos os ambientes', 'Cenas por voz ou aplicativo', 'Câmeras IP com alerta de movimento no celular', 'Fechaduras biométricas'],
    tags: ['IoT & cenas', 'CFTV IP', 'Wi-Fi mesh', 'Controle de acesso'],
    cta: 'Orçar projeto', mensagem: 'automação residencial e segurança',
  },
]

export function Cenarios() {
  const [filtro, setFiltro] = useState('todos')
  const [abertos, setAbertos] = useState<string[]>([])
  const visiveis = CENARIOS.filter((c) => filtro === 'todos' || c.id === filtro)

  return (
    <section id="cases" className="secao scroll-mt-24 border-t border-slate-200 bg-slate-50">
      <div className="faixa">
        <Titulo className="titulo max-w-3xl" destaque="Cenários de solução:" texto="software, rede e automação juntos" />
        <p className="mt-4 max-w-[65ch] text-lg">Desafios comuns e como a DataBIT Sistemas propõe resolvê-los. São cenários ilustrativos e não representam clientes específicos.</p>

        <div role="group" aria-label="Filtrar cenários por área" className="filtros mt-8">
          {[['todos', `Todos (${CENARIOS.length})`], ...CENARIOS.map((c) => [c.id, c.filtro])].map(([id, nome]) => (
            <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className={`filtro ${id === 'todos' ? 'col-span-2' : ''}`}>
              {nome}
            </button>
          ))}
        </div>

        <div className="pilha mt-8 grid grid-cols-1 gap-6">
          <AnimatePresence initial={false} mode="popLayout">
            {visiveis.map((c, i) => (
              <motion.div key={c.id} className="flex" style={{ '--i': i } as MotionStyle} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                <article className="service-card holofote">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-lg px-3 py-1 text-xs font-bold ${c.cor}`}>{c.selo}</span>
                    <span className="text-sm">{c.segmento}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold leading-snug sm:text-2xl">{c.titulo}</h3>
                  <p className="mt-4"><strong className="font-semibold text-slate-900">Desafio típico:</strong> {c.desafio}</p>
                  <button type="button" className="toque mt-2 flex items-center gap-1.5 self-start text-sm font-semibold text-tech sm:hidden" aria-expanded={abertos.includes(c.id)} aria-controls={`cenario-${c.id}`} onClick={() => setAbertos(abertos.includes(c.id) ? abertos.filter((x) => x !== c.id) : [...abertos, c.id])}>
                    {abertos.includes(c.id) ? 'Ocultar proposta' : 'Ver proposta e entregas'}
                    <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${abertos.includes(c.id) ? 'rotate-180' : ''}`} />
                  </button>
                  <div id={`cenario-${c.id}`} className={`flex-1 sm:block ${abertos.includes(c.id) ? 'block' : 'hidden'}`}>
                    <p className="mt-3"><strong className="font-semibold text-slate-900">Proposta:</strong> {c.solucao}</p>
                    <div className="mb-5 mt-5 rounded-xl bg-slate-100/80 p-4">
                    <h4 className="text-sm font-bold">O que entra no projeto</h4>
                    <ul className="mt-2 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                      {c.entregas.map((e) => <li key={e} className="flex gap-2"><Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ok" />{e}</li>)}
                    </ul>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                    <ul aria-label="Tecnologias" className="flex flex-wrap gap-1.5">
                      {c.tags.map((t) => <li key={t} className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">{t}</li>)}
                    </ul>
                    <a className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-tech hover:underline" href={whatsapp(`Olá! Vi o cenário de ${c.mensagem} no site da DataBIT Sistemas e gostaria de conversar sobre um projeto parecido.`)} target="_blank" rel="noopener noreferrer">
                      {c.cta} <ArrowUpRight aria-hidden className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-6 rounded-3xl bg-slate-900 p-6 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h3 className="text-xl font-bold !text-white sm:text-2xl">Tem um desafio técnico ou um projeto para tirar do papel?</h3>
            <p className="mt-2 text-slate-300">Agende uma conversa para definirmos arquitetura, prazos e investimento.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a className="pilula bg-emerald-400 !px-6 text-sm text-slate-950 hover:bg-emerald-300" href={whatsapp('Olá! Vi os cenários no site da DataBIT Sistemas e quero agendar uma conversa técnica sobre meu projeto.')} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden className="h-5 w-5 shrink-0" /> WhatsApp {TELEFONE}
            </a>
            <a className="pilula border border-white/25 !px-6 text-sm text-white hover:bg-white/10" href="#contato">Enviar por e-mail</a>
          </div>
        </div>
      </div>
    </section>
  )
}
