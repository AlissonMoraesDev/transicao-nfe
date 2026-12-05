import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, Mail, MessageCircle, Sparkles } from 'lucide-react'
import { mailto, whatsapp } from './contato'
import { analisar, emTexto, type Plano } from './motor'
import { Titulo } from './Rolagem'

const EXEMPLOS = [
  ['Criar sistema web e app', 'Quero criar um sistema web de gestão e um aplicativo para a equipe de campo.'],
  ['Integrar sistemas via API', 'Preciso integrar meu sistema atual via API com o CRM e o gateway de pagamentos.'],
  ['Rede corporativa, automação e câmeras', 'Preciso melhorar a rede corporativa e o Wi-Fi, fazer a automação comercial e instalar câmeras na empresa.'],
]

export function Arquiteto({ levarAoFormulario }: { levarAoFormulario: (interesses: string[]) => void }) {
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [analisando, setAnalisando] = useState(false)
  const [resultado, setResultado] = useState<{ relato: string; plano: Plano } | null>(null)
  const pedido = useRef(0)
  const campo = useRef<HTMLTextAreaElement>(null)
  const saida = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!resultado) return
    saida.current?.focus({ preventScroll: true })
    saida.current?.scrollIntoView({ block: 'nearest' })
  }, [resultado])
  useEffect(() => () => void pedido.current++, [])

  /** Qualquer edição descarta o plano e a análise em andamento. */
  function escrever(v: string) {
    pedido.current++
    setTexto(v)
    setErro('')
    setAnalisando(false)
    setResultado(null)
  }

  async function gerar(relato: string) {
    if (relato.trim().length < 15) {
      setErro('Descreva o desafio com um pouco mais de detalhe, em pelo menos 15 caracteres.')
      campo.current?.focus()
      return
    }
    const atual = ++pedido.current
    setErro('')
    setResultado(null)
    setAnalisando(true)
    const [plano] = await Promise.all([analisar(relato), new Promise((r) => setTimeout(r, 800))])
    if (atual !== pedido.current) return
    setAnalisando(false)
    setResultado({ relato, plano })
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    void gerar(texto)
  }
  const mensagem = resultado ? emTexto(resultado.relato, resultado.plano) : ''

  return (
    <section id="arquiteto" className="secao scroll-mt-24 border-t border-slate-200">
      <div className="faixa">
        <Titulo className="titulo max-w-4xl" destaque="Arquiteto de Soluções" texto="DataBIT" />
        <p className="mt-4 max-w-[65ch] text-lg">Descreva o desafio ou o desejo da sua empresa ou residência e receba um plano técnico sugerido na hora.</p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <form noValidate onSubmit={enviar}>
            <label htmlFor="desafio" className="text-sm font-semibold text-slate-800">O que você precisa resolver?</label>
            <textarea ref={campo} id="desafio" className="campo py-3" rows={5} maxLength={600} value={texto} onChange={(e) => escrever(e.target.value)} aria-invalid={!!erro} aria-describedby={erro ? 'desafio-erro' : 'desafio-nota'}
              placeholder="Ex: Preciso integrar meu sistema atual com um aplicativo de vendas externas e melhorar o Wi-Fi e câmeras da empresa..." />
            {erro && <p id="desafio-erro" className="mt-1 text-sm font-medium text-rose-700">{erro}</p>}
            <div role="group" aria-label="Exemplos para testar" className="mt-3 flex flex-wrap gap-2">
              {EXEMPLOS.map(([rotulo, exemplo]) => (
                <button key={rotulo} type="button" className="min-h-11 rounded-full border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-blue-900 hover:bg-blue-100"
                  onClick={() => { escrever(exemplo); void gerar(exemplo) }}>
                  {rotulo}
                </button>
              ))}
            </div>
            <button type="submit" disabled={analisando} className="btn btn-primary mt-5 min-h-14 w-full text-base sm:w-auto sm:px-8">
              <Sparkles aria-hidden className="h-5 w-5 shrink-0" /> {analisando ? 'Analisando…' : 'Gerar Arquitetura Recomendada'}
            </button>
            <p id="desafio-nota" className="mt-3 text-sm text-slate-600">Sugestão automática por palavras-chave, gerada no seu navegador. Nossa equipe valida antes de qualquer proposta.</p>
          </form>

          <p role="status" className="sr-only">{analisando ? 'Analisando o seu relato.' : resultado ? 'Plano técnico sugerido pronto.' : ''}</p>

          {analisando && (
            <div aria-hidden className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div className="h-full origin-left rounded-full bg-blue-600" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: 'easeInOut' }} />
            </div>
          )}

          {resultado && (
            <motion.div ref={saida} tabIndex={-1} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="mt-8 scroll-mt-24 border-t border-slate-200 pt-6 outline-none">
              <h3 className="text-2xl font-extrabold">Plano Técnico Sugerido</h3>
              {resultado.plano.semCorrespondencia && <p className="mt-2 text-slate-600">Não identificamos uma solução específica no texto. O melhor começo é uma conversa de consultoria.</p>}

              <h4 className="mt-6 text-sm font-bold">Soluções DataBIT Recomendadas</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {resultado.plano.solucoes.map((s) => (
                  <li key={s.nome} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">
                    {s.nome}
                    {s.motivo && <span className="block text-xs font-normal text-slate-300">citado: “{s.motivo}”</span>}
                  </li>
                ))}
              </ul>

              <h4 className="mt-6 text-sm font-bold">Roteiro em 3 fases</h4>
              <ol className="mt-3 grid gap-3 lg:grid-cols-3">
                {resultado.plano.fases.map((f, i) => (
                  <li key={f.nome} className="rounded-xl bg-slate-100/80 p-4">
                    <p className="flex items-center gap-3 font-bold text-slate-900"><span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600 text-sm text-white">{i + 1}</span>{f.nome}</p>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">{f.itens.map((t) => <li key={t}>{t}</li>)}</ul>
                  </li>
                ))}
              </ol>

              <h4 className="mt-6 text-sm font-bold">Stack e tecnologias envolvidas</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {resultado.plano.stack.map((t) => <li key={t} className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-900">{t}</li>)}
              </ul>

              <div className="mt-7 flex flex-col gap-3 lg:flex-row">
                <a className="btn btn-whatsapp ima min-h-14 text-base lg:px-6" href={whatsapp(mensagem)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden className="h-5 w-5 shrink-0" /> Validar esta Arquitetura no WhatsApp</a>
                <a className="btn-ghost min-h-14" href={mailto('Plano técnico sugerido - DataBIT Sistemas', mensagem)}><Mail aria-hidden className="h-5 w-5 shrink-0" /> Enviar por e-mail</a>
                <button type="button" className="btn-ghost min-h-14" onClick={() => levarAoFormulario(resultado.plano.solucoes.map((s) => s.nome))}><ArrowDown aria-hidden className="h-5 w-5 shrink-0" /> Levar para o formulário</button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}
