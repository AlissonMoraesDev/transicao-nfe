import { Plus, Trash2 } from 'lucide-react'
import { brl, numero } from '../regras'
import { Area, Bancada, BotaoAcao, Campo, Imprimir, Opcao, Selecao, useCampos } from '../ui'
import { Assinado, Assinaturas, Folha, hoje } from './documento'

type Item = { id: number; descricao: string; qtd: string; preco: string }
let proximo = 2

export default function Recibo() {
  const [v, m, set] = useCampos({ tipo: 'orcamento', emitente: '', documento: '', contato: '', cliente: '', docCliente: '', cidade: '', data: hoje(), validade: '15 dias', obs: '', marca: true, itens: [{ id: 1, descricao: '', qtd: '1', preco: '' }] as Item[] })
  const itens = (f: (a: Item[]) => Item[]) => set((a) => ({ ...a, itens: f(a.itens) }))
  const linhas = v.itens.filter((i) => i.descricao.trim()).map((i) => ({ ...i, total: Math.max(numero(i.qtd) || 0, 0) * Math.max(numero(i.preco) || 0, 0) }))
  const total = linhas.reduce((s, i) => s + i.total, 0)
  const recibo = v.tipo === 'recibo'
  const folha = (
    <Folha>
      <p className="text-2xl font-extrabold">{recibo ? 'Recibo' : 'Orçamento'}</p>
      <p className="mt-2 font-bold">{v.emitente || 'Nome do emitente'}</p>
      <p>{[v.documento, v.contato].filter(Boolean).join(' · ')}</p>
      <p className="mt-4">{recibo ? <>Recebi de <strong>{v.cliente || 'cliente'}</strong>{v.docCliente && ` (${v.docCliente})`} a quantia de <strong>{brl(total)}</strong>, referente aos itens abaixo.</> : <>Para: <strong>{v.cliente || 'cliente'}</strong>{v.docCliente && ` (${v.docCliente})`}</>}</p>
      <table className="mt-4 w-full border-collapse">
        <thead><tr className="border-b-2 border-slate-900 text-left"><th className="py-1">Item</th><th className="py-1 text-right">Qtd.</th><th className="py-1 text-right">Total</th></tr></thead>
        <tbody>{linhas.map((i) => <tr key={i.id} className="border-b border-slate-200"><td className="py-1.5 pr-2">{i.descricao}</td><td className="py-1.5 text-right">{i.qtd}</td><td className="num py-1.5 text-right">{brl(i.total)}</td></tr>)}</tbody>
      </table>
      <p className="num mt-3 text-right text-lg font-extrabold">Total: {brl(total)}</p>
      {!recibo && v.validade && <p className="mt-2">Validade da proposta: {v.validade}.</p>}
      {v.obs && <p className="mt-2 whitespace-pre-wrap">{v.obs}</p>}
      <p className="mt-6">{[v.cidade, v.data].filter(Boolean).join(', ')}.</p>
      <Assinaturas nomes={recibo ? [v.emitente || 'Emitente', 'Testemunha ou cliente'] : [v.emitente || 'Emitente', `De acordo: ${v.cliente || 'cliente'}`]} />
      {v.marca && <Assinado />}
    </Folha>
  )
  const t = (k: 'emitente' | 'documento' | 'contato' | 'cliente' | 'docCliente' | 'cidade' | 'data' | 'validade', rotulo: string) => <Campo rotulo={rotulo} valor={v[k]} mudar={m(k)} />
  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <div className="max-h-[60dvh] overflow-auto rounded-2xl border border-slate-200 bg-white p-5" tabIndex={0} aria-label="Prévia do documento">{folha}</div>
          <Imprimir validar={() => (!v.emitente.trim() || !v.cliente.trim() || !linhas.length ? 'Informe o emitente, o cliente e ao menos um item com descrição.' : '')}>{folha}</Imprimir>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Selecao rotulo="Documento" valor={v.tipo} mudar={m('tipo')} opcoes={[['orcamento', 'Orçamento'], ['recibo', 'Recibo']]} />
        {t('emitente', 'Emitente (seu nome ou empresa)')}{t('documento', 'CPF ou CNPJ do emitente')}{t('contato', 'Telefone ou e-mail')}{t('cliente', 'Cliente')}{t('docCliente', 'CPF ou CNPJ do cliente (opcional)')}
      </div>
      <ul className="mt-6 grid gap-4 border-t border-slate-200 pt-6">
        {v.itens.map((i, k) => (
          <li key={i.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
            {(['descricao', 'qtd', 'preco'] as const).map((c) => <Campo key={c} className={c === 'descricao' ? 'col-span-3' : ''} rotulo={c === 'descricao' ? `Item ${k + 1}` : c === 'qtd' ? 'Quantidade' : 'Preço unitário'} valor={i[c]} inputMode={c === 'descricao' ? 'text' : 'decimal'} mudar={(x) => itens((a) => a.map((y) => (y.id === i.id ? { ...y, [c]: x } : y)))} />)}
            <button type="button" aria-label={`Remover item ${k + 1}`} disabled={v.itens.length === 1} className="toque grid h-12 w-12 place-items-center rounded-xl border border-slate-300 text-slate-700 disabled:opacity-40" onClick={() => itens((a) => a.filter((y) => y.id !== i.id))}><Trash2 aria-hidden className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-3"><BotaoAcao icone={Plus} onClick={() => itens((a) => [...a, { id: proximo++, descricao: '', qtd: '1', preco: '' }])}>Adicionar item</BotaoAcao></div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {t('cidade', 'Cidade')}{t('data', 'Data')}{!recibo && t('validade', 'Validade')}
        <Area className="sm:col-span-2" linhas={3} rotulo="Observações (opcional)" valor={v.obs} mudar={m('obs')} />
      </div>
      <Opcao marcado={v.marca} mudar={m('marca')}>Mostrar a linha "gerado via DataBIT Sistemas"</Opcao>
    </Bancada>
  )
}
