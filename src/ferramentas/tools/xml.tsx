import { useRef, useState } from 'react'
import { FileCode2, X } from 'lucide-react'
import { brl, formatoCNPJ, formatoCPF } from '../regras'
import { lerNota, type Nota } from '../nota'
import { Alerta, BotaoAcao, Cartao, Imprimir } from '../ui'

const doc = (v: string) => (v.length === 11 ? formatoCPF(v) : v.length === 14 ? formatoCNPJ(v) : v)

function Resumo({ n }: { n: Nota }) {
  const parte = (titulo: string, p: Nota['emitente']) => (
    <div>
      <p className="font-bold">{titulo}</p>
      {p ? <><p>{p.nome}</p><p>{doc(p.documento)}</p><p>{p.endereco}</p></> : <p>Não identificado no arquivo.</p>}
    </div>
  )
  return (
    <div className="folha break-words text-sm text-slate-900">
      <p className="text-xl font-extrabold">{n.modelo} nº {n.numero} · série {n.serie}</p>
      <p>{[n.emissao, n.natureza].filter(Boolean).join(' · ')}</p>
      <p className="mt-2 font-bold">Chave de acesso</p>
      <p className="break-all font-mono text-xs">{n.chave.replace(/(.{4})/g, '$1 ').trim() || 'Não informada'}</p>
      <p className="mt-2">{n.protocolo || 'Arquivo sem protocolo de autorização.'}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{parte('Emitente', n.emitente)}{parte('Destinatário', n.destinatario)}</div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} aria-label="Itens da nota">
        <table className="w-full border-collapse text-xs">
          <thead><tr className="border-b-2 border-slate-900 text-left"><th className="py-1 pr-2">Item</th><th className="py-1 pr-2 text-right">Qtd.</th><th className="py-1 pr-2 text-right">Unitário</th><th className="py-1 text-right">Total</th></tr></thead>
          <tbody>{n.itens.map((i, k) => <tr key={k} className="border-b border-slate-200 align-top"><td className="py-1.5 pr-2">{i.descricao}<span className="block text-slate-600">{[i.codigo, i.cfop && `CFOP ${i.cfop}`].filter(Boolean).join(' · ')}</span></td><td className="num py-1.5 pr-2 text-right">{i.quantidade} {i.unidade}</td><td className="num py-1.5 pr-2 text-right">{brl(i.unitario)}</td><td className="num py-1.5 text-right">{brl(i.total)}</td></tr>)}</tbody>
        </table>
      </div>
      <dl className="num ml-auto mt-3 max-w-xs">
        {n.totais.map(([r, v]) => <div key={r} className="flex justify-between gap-4"><dt>{r}</dt><dd className="font-bold">{brl(v)}</dd></div>)}
      </dl>
      <p className="mt-4 text-xs text-slate-600">Resumo de leitura do XML. Não é DANFE nem documento fiscal.</p>
    </div>
  )
}

export default function Xml() {
  const [nota, setNota] = useState<Nota | null>(null)
  const [erro, setErro] = useState('')
  const entrada = useRef<HTMLInputElement>(null)
  async function ler(f?: File) {
    if (!f) return
    setNota(null)
    setErro('')
    if (f.size > 5 * 1024 * 1024) return setErro('O arquivo passa de 5 MB.')
    try {
      const bytes = await f.arrayBuffer()
      const inicio = new TextDecoder('ascii').decode(bytes.slice(0, 200))
      const latin = /encoding=["'](iso-8859-1|windows-1252)/i.test(inicio)
      setNota(lerNota(new TextDecoder(latin ? 'windows-1252' : 'utf-8').decode(bytes)))
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível ler o arquivo.')
    }
  }
  return (
    <div className="faixa grid gap-6">
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); ler(e.dataTransfer.files[0]) }} className="grid justify-items-center gap-3 rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
        <input ref={entrada} type="file" accept=".xml,text/xml,application/xml" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { ler(e.target.files?.[0]); e.target.value = '' }} />
        <BotaoAcao principal icone={FileCode2} onClick={() => entrada.current!.click()}>Escolher XML</BotaoAcao>
        <p className="text-sm">ou arraste para cá o XML de uma NF-e ou NFC-e.</p>
      </div>
      <div role="alert">{erro && <Alerta>{erro}</Alerta>}</div>
      {nota && (
        <>
          <p role="status" className="sr-only">Nota {nota.numero} lida, com {nota.itens.length} itens.</p>
          {nota.homologacao && <Alerta>Nota emitida em ambiente de homologação: sem valor fiscal.</Alerta>}
          <Cartao className="min-w-0"><Resumo n={nota} /></Cartao>
          <div className="grid gap-2 sm:max-w-xl sm:grid-cols-2">
            <Imprimir pagina="size: A4; margin: 12mm" rotulo="Imprimir resumo"><Resumo n={nota} /></Imprimir>
            <BotaoAcao icone={X} onClick={() => setNota(null)}>Limpar</BotaoAcao>
          </div>
        </>
      )}
      <Alerta>A leitura não valida a assinatura digital nem consulta a SEFAZ: ela não prova que a nota é autêntica ou continua autorizada. Consulte a chave no portal oficial.</Alerta>
    </div>
  )
}
