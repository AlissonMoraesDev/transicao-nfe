import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, FilePlus2, Scissors, Combine, Trash2 } from 'lucide-react'
import { dec, paginas } from '../regras'
import { Alerta, apelido, baixar, BotaoAcao, Campo, Cartao } from '../ui'

type Arquivo = { id: number; nome: string; bytes: ArrayBuffer; paginas: number }
const MAXIMO = 100 * 1024 * 1024
let proximo = 1

/* A biblioteca só é baixada quando alguém escolhe um arquivo. */
const biblioteca = () => import('pdf-lib')

export default function Pdf() {
  const [arquivos, setArquivos] = useState<Arquivo[]>([])
  const [intervalo, setIntervalo] = useState('')
  const [escolhido, setEscolhido] = useState(0)
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const entrada = useRef<HTMLInputElement>(null)

  async function receber(lista: File[]) {
    setOcupado(true)
    setAviso('')
    const problemas: string[] = []
    let soma = arquivos.reduce((s, a) => s + a.bytes.byteLength, 0)
    try {
      const { PDFDocument } = await biblioteca()
      for (const f of lista) {
        if (soma + f.size > MAXIMO) {
          problemas.push(`${f.name}: passa do limite de 100 MB no total`)
          continue
        }
        try {
          const bytes = await f.arrayBuffer()
          const doc = await PDFDocument.load(bytes)
          soma += f.size
          setArquivos((a) => [...a, { id: proximo++, nome: f.name, bytes, paginas: doc.getPageCount() }])
        } catch (e) {
          problemas.push(`${f.name}: ${String(e).includes('encrypted') ? 'protegido por senha ou criptografado' : 'não é um PDF válido'}`)
        }
      }
    } catch {
      problemas.push('Não foi possível carregar o leitor de PDF. Verifique a conexão e tente de novo')
    }
    setAviso(problemas.join('. '))
    setOcupado(false)
  }

  async function salvar(partes: { a: Arquivo; indices?: number[] }[], nome: string) {
    setOcupado(true)
    setAviso('')
    try {
      const { PDFDocument } = await biblioteca()
      const saida = await PDFDocument.create()
      for (const { a, indices } of partes) {
        const origem = await PDFDocument.load(a.bytes)
        ;(await saida.copyPages(origem, indices ?? origem.getPageIndices())).forEach((p) => saida.addPage(p))
      }
      baixar(new Blob([await saida.save()], { type: 'application/pdf' }), nome)
      setAviso(`Arquivo ${nome} gerado com ${saida.getPageCount()} página(s).`)
    } catch {
      setAviso('Não foi possível montar o PDF. Algum arquivo pode estar danificado.')
    }
    setOcupado(false)
  }

  const mover = (i: number, passo: number) => setArquivos((a) => { const b = [...a]; [b[i], b[i + passo]] = [b[i + passo], b[i]]; return b })
  const alvo = arquivos.find((a) => a.id === escolhido) ?? arquivos[0]
  const indices = alvo ? paginas(intervalo, alvo.paginas) : null

  return (
    <div className="faixa grid gap-6">
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); receber([...e.dataTransfer.files]) }} className="grid justify-items-center gap-3 rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
        <input ref={entrada} type="file" multiple accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { receber([...(e.target.files ?? [])]); e.target.value = '' }} />
        <BotaoAcao principal icone={FilePlus2} disabled={ocupado} onClick={() => entrada.current!.click()}>Escolher PDFs</BotaoAcao>
        <p className="text-sm">ou arraste para cá. Até 100 MB no total.</p>
      </div>
      <p role="status" className="text-sm font-semibold text-slate-900">{ocupado ? 'Processando…' : aviso}</p>
      {arquivos.length > 0 && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Cartao className="min-w-0">
            <h2 className="!text-2xl">Unir na ordem abaixo</h2>
            <ol className="mt-3 divide-y divide-slate-200">
              {arquivos.map((a, i) => (
                <li key={a.id} className="flex flex-wrap items-center gap-2 py-3">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="truncate text-sm font-semibold text-slate-900">{i + 1}. {a.nome}</p>
                    <p className="text-sm">{a.paginas} página(s) · {dec(a.bytes.byteLength / 1024 / 1024)} MB</p>
                  </div>
                  <button type="button" className="btn-ghost toque !px-3" aria-label={`Subir ${a.nome}`} disabled={i === 0} onClick={() => mover(i, -1)}><ArrowUp aria-hidden className="h-4 w-4" /></button>
                  <button type="button" className="btn-ghost toque !px-3" aria-label={`Descer ${a.nome}`} disabled={i === arquivos.length - 1} onClick={() => mover(i, 1)}><ArrowDown aria-hidden className="h-4 w-4" /></button>
                  <button type="button" className="btn-ghost toque !px-3" aria-label={`Remover ${a.nome}`} onClick={() => setArquivos((x) => x.filter((y) => y.id !== a.id))}><Trash2 aria-hidden className="h-4 w-4" /></button>
                </li>
              ))}
            </ol>
            <div className="mt-3 grid"><BotaoAcao principal icone={Combine} disabled={ocupado || arquivos.length < 2} onClick={() => salvar(arquivos.map((a) => ({ a })), 'pdf-unido.pdf')}>Unir {arquivos.length} arquivos</BotaoAcao></div>
          </Cartao>
          <Cartao className="min-w-0">
            <h2 className="!text-2xl">Extrair páginas</h2>
            <label htmlFor="alvo" className="mt-4 block text-sm font-semibold text-slate-900">Arquivo</label>
            <select id="alvo" className="campo" value={alvo.id} onChange={(e) => setEscolhido(Number(e.target.value))}>{arquivos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.paginas} p.)</option>)}</select>
            <Campo className="mt-4" rotulo="Páginas" valor={intervalo} mudar={setIntervalo} placeholder="1-3, 5" ajuda="Separe por vírgula. Use hífen para intervalos." erro={intervalo && !indices ? `Use páginas de 1 a ${alvo.paginas}, como 1-3, 5.` : ''} />
            <div className="mt-3 grid"><BotaoAcao icone={Scissors} disabled={ocupado || !indices} onClick={() => salvar([{ a: alvo, indices: indices! }], `${apelido(alvo.nome.replace(/\.pdf$/i, ''), 'documento')}-paginas.pdf`)}>Extrair {indices ? `${indices.length} página(s)` : 'páginas'}</BotaoAcao></div>
          </Cartao>
        </div>
      )}
      <Alerta>Assinaturas digitais, formulários e marcadores podem se perder ao unir ou extrair. Guarde os arquivos originais.</Alerta>
    </div>
  )
}
