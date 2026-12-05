import { Plus, Trash2 } from 'lucide-react'
import { brl, numero } from '../regras'
import { Area, Bancada, BotaoAcao, Campo, Imprimir, Opcao, useCampos } from '../ui'
import { Assinado, Assinaturas, Folha, hoje } from './documento'

type Item = { id: number; descricao: string; qtd: string; preco: string }
let proximo = 2

export default function OrdemDeServico() {
  const [v, m, set] = useCampos({ numero: '0001', data: hoje(), empresa: '', contato: '', cliente: '', telefone: '', equipamento: '', patrimonio: '', defeito: '', laudo: '', obs: '', marca: true, itens: [{ id: 1, descricao: '', qtd: '1', preco: '' }] as Item[] })
  const itens = (f: (a: Item[]) => Item[]) => set((a) => ({ ...a, itens: f(a.itens) }))
  const linhas = v.itens.filter((i) => i.descricao.trim()).map((i) => ({ ...i, total: Math.max(numero(i.qtd) || 0, 0) * Math.max(numero(i.preco) || 0, 0) }))
  const total = linhas.reduce((s, i) => s + i.total, 0)
  const bloco = (titulo: string, texto: string) => (
    <div className="mt-3"><p className="font-bold">{titulo}</p><p className="min-h-10 whitespace-pre-wrap border border-slate-300 p-2">{texto}</p></div>
  )
  const folha = (
    <Folha>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-slate-900 pb-2">
        <p className="text-xl font-extrabold">Ordem de Serviço nº {v.numero}</p>
        <p>{v.data}</p>
      </div>
      <p className="mt-2 font-bold">{v.empresa || 'Nome da empresa'}</p>
      <p>{v.contato}</p>
      <p className="mt-3"><strong>Cliente:</strong> {v.cliente}{v.telefone && ` · ${v.telefone}`}</p>
      <p><strong>Equipamento:</strong> {v.equipamento}{v.patrimonio && ` · Patrimônio/série: ${v.patrimonio}`}</p>
      {bloco('Defeito relatado', v.defeito)}
      {bloco('Laudo técnico', v.laudo)}
      <table className="mt-3 w-full border-collapse">
        <thead><tr className="border-b-2 border-slate-900 text-left"><th className="py-1">Peça ou serviço</th><th className="py-1 text-right">Qtd.</th><th className="py-1 text-right">Total</th></tr></thead>
        <tbody>{linhas.map((i) => <tr key={i.id} className="border-b border-slate-200"><td className="py-1.5 pr-2">{i.descricao}</td><td className="py-1.5 text-right">{i.qtd}</td><td className="num py-1.5 text-right">{brl(i.total)}</td></tr>)}</tbody>
      </table>
      <p className="num mt-2 text-right text-lg font-extrabold">Total: {brl(total)}</p>
      {v.obs && <p className="mt-2 whitespace-pre-wrap">{v.obs}</p>}
      <Assinaturas nomes={['Técnico responsável', v.cliente || 'Cliente']} />
      {v.marca && <Assinado />}
    </Folha>
  )
  const t = (k: 'numero' | 'data' | 'empresa' | 'contato' | 'cliente' | 'telefone' | 'equipamento' | 'patrimonio', rotulo: string) => <Campo rotulo={rotulo} valor={v[k]} mudar={m(k)} />
  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <div className="max-h-[60dvh] overflow-auto rounded-2xl border border-slate-200 bg-white p-5" tabIndex={0} aria-label="Prévia da ordem de serviço">{folha}</div>
          <Imprimir pagina="size: A4; margin: 12mm" validar={() => (!v.empresa.trim() || !v.cliente.trim() || !v.equipamento.trim() ? 'Informe a empresa, o cliente e o equipamento.' : '')}>{folha}</Imprimir>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {t('numero', 'Número da OS')}{t('data', 'Data')}{t('empresa', 'Sua empresa')}{t('contato', 'Telefone ou e-mail da empresa')}{t('cliente', 'Cliente')}{t('telefone', 'Telefone do cliente')}{t('equipamento', 'Equipamento')}{t('patrimonio', 'Patrimônio ou número de série')}
        <Area className="sm:col-span-2" linhas={3} rotulo="Defeito relatado" valor={v.defeito} mudar={m('defeito')} />
        <Area className="sm:col-span-2" linhas={3} rotulo="Laudo técnico" valor={v.laudo} mudar={m('laudo')} />
      </div>
      <ul className="mt-6 grid gap-4 border-t border-slate-200 pt-6">
        {v.itens.map((i, k) => (
          <li key={i.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
            {(['descricao', 'qtd', 'preco'] as const).map((c) => <Campo key={c} className={c === 'descricao' ? 'col-span-3' : ''} rotulo={c === 'descricao' ? `Peça ou serviço ${k + 1}` : c === 'qtd' ? 'Quantidade' : 'Preço unitário'} valor={i[c]} inputMode={c === 'descricao' ? 'text' : 'decimal'} mudar={(x) => itens((a) => a.map((y) => (y.id === i.id ? { ...y, [c]: x } : y)))} />)}
            <button type="button" aria-label={`Remover linha ${k + 1}`} disabled={v.itens.length === 1} className="toque grid h-12 w-12 place-items-center rounded-xl border border-slate-300 text-slate-700 disabled:opacity-40" onClick={() => itens((a) => a.filter((y) => y.id !== i.id))}><Trash2 aria-hidden className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-3"><BotaoAcao icone={Plus} onClick={() => itens((a) => [...a, { id: proximo++, descricao: '', qtd: '1', preco: '' }])}>Adicionar linha</BotaoAcao></div>
      <Area className="mt-6" linhas={2} rotulo="Observações, garantia ou prazo (opcional)" valor={v.obs} mudar={m('obs')} />
      <Opcao marcado={v.marca} mudar={m('marca')}>Mostrar a linha "gerado via DataBIT Sistemas"</Opcao>
    </Bancada>
  )
}
