import { brl, dec, numero, precificar } from '../regras'
import { Alerta, Bancada, Campo, Numeros, useCampos } from '../ui'

const n = (v: string) => numero(v) || 0

export default function Margem() {
  const [v, m] = useCampos({ custo: '50', extras: '', impostos: '6', cartao: '3,5', comissao: '', margem: '30', fixos: '' })
  const custo = n(v.custo) + n(v.extras)
  const taxas = n(v.impostos) + n(v.cartao) + n(v.comissao)
  const margem = n(v.margem)
  const r = precificar({ custo, taxas, margem, fixos: n(v.fixos) })
  const estourou = taxas + margem >= 100
  const campo = (k: keyof typeof v, rotulo: string, ajuda?: string) => <Campo rotulo={rotulo} valor={v[k]} mudar={m(k)} inputMode="decimal" ajuda={ajuda} />
  return (
    <Bancada
      resultado={
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6" role="status">
          {estourou ? (
            <Alerta>Taxas ({dec(taxas)}%) mais margem ({dec(margem)}%) somam {dec(taxas + margem)}%. Com 100% ou mais não existe preço que feche a conta: reduza a margem ou as taxas.</Alerta>
          ) : r ? (
            <>
              <p className="text-sm">Preço de venda sugerido</p>
              <p className="num text-5xl font-extrabold text-slate-900">{brl(r.preco)}</p>
              <Numeros itens={[['Lucro por unidade', brl(r.lucro)], ['Markup sobre o custo', `${dec(r.markup)}%`], ['Taxas por unidade', brl((r.preco * taxas) / 100)], ['Ponto de equilíbrio', r.equilibrio === null ? 'Informe os custos fixos' : `${r.equilibrio.toLocaleString('pt-BR')} un./mês`]]} />
              {margem > 0 && <p className="mt-3 text-sm">Se você só somasse {dec(margem)}% ao custo, a margem real seria de <strong>{dec(r.margemSeMarkup)}%</strong>.</p>}
            </>
          ) : (
            <p className="text-sm font-semibold">Informe o custo do produto.</p>
          )}
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {campo('custo', 'Custo do produto (R$)')}
        {campo('extras', 'Outros custos por unidade (R$)', 'Frete, embalagem.')}
        {campo('impostos', 'Impostos sobre a venda (%)', 'Confirme a alíquota com seu contador.')}
        {campo('cartao', 'Taxa de cartão (%)')}
        {campo('comissao', 'Comissão ou marketplace (%)')}
        {campo('margem', 'Margem desejada sobre a venda (%)', 'Antes de pagar os custos fixos.')}
        {campo('fixos', 'Custos fixos do mês (R$)', 'Para o ponto de equilíbrio.')}
      </div>
    </Bancada>
  )
}
