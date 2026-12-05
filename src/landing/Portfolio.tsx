import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Cctv, Code2, Compass, Home, Network, Plug, Smartphone, Store, type LucideIcon } from 'lucide-react'
import { whatsapp } from './contato'
import { DIAGRAMAS } from './Diagramas'

type Servico = { icon: LucideIcon; nome: string; texto: string; tags: string[]; diagrama?: keyof typeof DIAGRAMAS; area: string }

const DESTAQUE = 'md:col-span-6 lg:col-span-8'
const COMPACTO = 'md:col-span-3 lg:col-span-4'
const FAIXA = 'md:col-span-3 lg:col-span-12'

export const PILARES: { id: string; aba: string; titulo: string; cor: string; etiqueta: string; servicos: Servico[] }[] = [
  {
    id: 'software', aba: 'Software & APIs', titulo: 'Engenharia de Software & Produtos Digitais', cor: 'bg-blue-100 text-blue-800', etiqueta: 'border-blue-200 bg-blue-50 text-blue-900',
    servicos: [
      { icon: Plug, nome: 'APIs, Integrações & Webhooks', texto: 'Seus sistemas conversando entre si, sem retrabalho manual.', tags: ['REST', 'Webhooks', 'CRM e pagamentos'], area: DESTAQUE, diagrama: 'api' },
      { icon: Code2, nome: 'Desenvolvimento de Sistemas & Plataformas Sob Medida', texto: 'Um sistema desenhado para a regra de negócio da sua empresa.', tags: ['ERP', 'SaaS', 'Portais B2B'], area: COMPACTO },
      { icon: Smartphone, nome: 'Aplicativos Web & Mobile (PWA / iOS / Android)', texto: 'Equipe de campo e clientes usam o mesmo sistema no celular ou no computador.', tags: ['PWA', 'iOS', 'Android'], area: FAIXA },
    ],
  },
  {
    id: 'infraestrutura', aba: 'Infra & Automação', titulo: 'Infraestrutura, Consultoria & Operação Comercial', cor: 'bg-amber-100 text-amber-900', etiqueta: 'border-amber-200 bg-amber-50 text-amber-900',
    servicos: [
      { icon: Network, nome: 'Infraestrutura de TI & Redes Corporativas', texto: 'Rede cabeada e Wi-Fi organizados, com segundo link para quando o principal cair.', tags: ['Switches gerenciáveis', 'Load balance', 'Servidores e cloud'], area: DESTAQUE, diagrama: 'rede' },
      { icon: Compass, nome: 'Consultoria Estratégica em TI', texto: 'Decisões de tecnologia apoiadas em diagnóstico, não em palpite.', tags: ['Arquitetura', 'Segurança de dados', 'Continuidade'], area: COMPACTO },
      { icon: Store, nome: 'Automação Comercial', texto: 'Ponto de venda integrado ao fluxo da sua loja.', tags: ['PDV', 'Terminais', 'Periféricos'], area: FAIXA },
    ],
  },
  {
    id: 'ambientes', aba: 'Casa & Segurança', titulo: 'Ambientes Inteligentes & Proteção Patrimonial', cor: 'bg-emerald-100 text-emerald-900', etiqueta: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    servicos: [
      { icon: Home, nome: 'Automação Residencial (Smart Home)', texto: 'Conforto e economia de energia controlados por voz ou celular.', tags: ['Iluminação', 'Climatização', 'Cenas'], area: DESTAQUE, diagrama: 'casa' },
      { icon: Cctv, nome: 'Segurança Eletrônica & Monitoramento', texto: 'Veja as câmeras pelo celular e controle quem entra no imóvel.', tags: ['CFTV IP', 'Alarmes', 'Biometria e facial'], area: 'md:col-span-6 lg:col-span-4' },
    ],
  },
]

export function Portfolio({ filtro, setFiltro }: { filtro: string; setFiltro: (f: string) => void }) {
  return (
    <>
      <div role="group" aria-label="Filtrar soluções por área" className="filtros mt-10">
        {[['todos', 'Todos'], ...PILARES.map((p) => [p.id, p.aba])].map(([id, nome]) => (
          <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className="filtro">
            {nome}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-8 sm:space-y-14">
        <AnimatePresence initial={false} mode="popLayout">
          {PILARES.filter((p) => filtro === 'todos' || filtro === p.id).map((p) => (
            <motion.div key={p.id} id={p.id} className="scroll-mt-24 pt-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
              <h3 className="flex items-start gap-3 text-xl font-semibold sm:text-2xl"><span aria-hidden className={`mt-2 h-3 w-3 shrink-0 rounded-full ring-4 ring-inset ring-current sm:mt-2.5 ${p.cor}`} />{p.titulo}</h3>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-5 md:grid-cols-6 lg:grid-cols-12">
                {p.servicos.map((s, i) => {
                  const Diagrama = s.diagrama && DIAGRAMAS[s.diagrama]
                  return (
                  <motion.li key={s.nome} className={`flex min-w-0 ${s.area}`} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}>
                  <article className="service-card holofote min-w-0">
                    <div className="flex items-center gap-3 sm:block">
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl ${p.cor}`}><s.icon aria-hidden="true" className="h-6 w-6 stroke-[1.5] sm:h-7 sm:w-7" /></span>
                      <h4 className="text-base font-bold leading-snug text-slate-900 sm:mt-5 sm:text-lg">{s.nome}</h4>
                    </div>
                    <p className="mt-3 text-slate-600 sm:mt-2">{s.texto}</p>
                    {Diagrama && <Diagrama />}
                    <ul aria-label="Tecnologias e recursos" className="mb-1 mt-3 flex flex-1 sm:mt-4 flex-wrap content-start gap-2">
                      {s.tags.map((t) => <li key={t} className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${p.etiqueta}`}>{t}</li>)}
                    </ul>
                    <a className="mt-2 inline-flex min-h-11 sm:mt-4 sm:min-h-12 items-center gap-1.5 self-start text-sm font-semibold text-tech hover:underline" href={whatsapp(`Olá! Vim pela página da DataBIT Sistemas e quero conversar sobre: ${s.nome}.`)} target="_blank" rel="noopener noreferrer" aria-label={`Conversar no WhatsApp sobre ${s.nome}`}>
                      Conversar no WhatsApp <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </article>
                  </motion.li>
                  )
                })}
              </ul>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
