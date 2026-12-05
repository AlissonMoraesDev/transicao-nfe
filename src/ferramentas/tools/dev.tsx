import { useRef, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { cnpjValido, cpfValido, digitos, gerarCNPJ, gerarCPF, gerarPlaca } from '../regras'
import { Alerta, BotaoAcao, Campo, Cartao, Opcao, Selecao, useCampos } from '../ui'

type Endereco = Record<'cep' | 'logradouro' | 'bairro' | 'localidade' | 'uf', string>

export default function Dev() {
  const [v, m] = useCampos({ tipo: 'cpf', quantidade: '5', alfa: false, conferir: '', cep: '' })
  const [lista, setLista] = useState<string[]>([])
  const [busca, setBusca] = useState<{ estado: 'nada' | 'buscando' | 'erro'; texto?: string } | { estado: 'ok'; dados: Endereco }>({ estado: 'nada' })
  const pedido = useRef(0)

  const gerar = () => setLista(Array.from({ length: Number(v.quantidade) }, () => (v.tipo === 'cpf' ? gerarCPF() : v.tipo === 'cnpj' ? gerarCNPJ(v.alfa) : gerarPlaca())))
  const t = v.conferir.trim()
  const veredito = !t ? '' : digitos(t).length === 11 && !/[a-z]/i.test(t) ? `CPF ${cpfValido(t) ? 'com dígitos verificadores corretos' : 'inválido'}.` : t.replace(/[^0-9a-z]/gi, '').length === 14 ? `CNPJ ${cnpjValido(t) ? 'com dígitos verificadores corretos' : 'inválido'}.` : 'Digite os 11 caracteres do CPF ou os 14 do CNPJ.'

  async function buscar() {
    const cep = digitos(v.cep)
    if (cep.length !== 8) return setBusca({ estado: 'erro', texto: 'O CEP tem 8 números.' })
    const eu = ++pedido.current
    setBusca({ estado: 'buscando' })
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer' })
      if (!r.ok) throw new Error()
      const dados = await r.json()
      if (eu !== pedido.current) return
      setBusca(dados.erro ? { estado: 'erro', texto: 'CEP não encontrado.' } : { estado: 'ok', dados })
    } catch {
      if (eu === pedido.current) setBusca({ estado: 'erro', texto: 'Não foi possível consultar o ViaCEP agora. Tente de novo.' })
    }
  }

  return (
    <div className="faixa grid items-start gap-6 lg:grid-cols-2">
      <Cartao className="min-w-0">
        <h2 className="!text-2xl">Gerar dados de teste</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Selecao rotulo="Tipo" valor={v.tipo} mudar={(x) => { m('tipo')(x); setLista([]) }} opcoes={[['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['placa', 'Placa Mercosul']]} />
          <Selecao rotulo="Quantidade" valor={v.quantidade} mudar={m('quantidade')} opcoes={[['1', '1'], ['5', '5'], ['10', '10'], ['50', '50']]} />
        </div>
        {v.tipo === 'cnpj' && <Opcao marcado={v.alfa} mudar={m('alfa')}>CNPJ alfanumérico (formato novo)</Opcao>}
        <div className="mt-4 grid gap-2">
          <BotaoAcao principal icone={RefreshCw} onClick={gerar}>Gerar</BotaoAcao>
          {lista.length > 0 && <BotaoCopiar texto={lista.join('\n')} rotulo="Copiar lista" feito="Lista copiada!" />}
        </div>
        <ul aria-live="polite" className="mt-4 max-h-72 overflow-auto font-mono text-sm text-slate-900">{lista.map((x, i) => <li key={i} className="border-b border-slate-100 py-1.5">{x}</li>)}</ul>
        <Alerta>Números sorteados só para homologar software. Podem coincidir com documentos ou placas reais: não os use para cadastro, compra ou identificação.</Alerta>
      </Cartao>
      <div className="grid min-w-0 gap-6">
        <Cartao>
          <h2 className="!text-2xl">Validar CPF ou CNPJ</h2>
          <Campo className="mt-4" rotulo="CPF ou CNPJ" valor={v.conferir} mudar={m('conferir')} autoCapitalize="characters" spellCheck={false} />
          <p role="status" className="mt-3 font-semibold text-slate-900">{veredito}</p>
          <p className="text-sm">A conferência é matemática. Não diz se o documento existe ou está ativo na Receita.</p>
        </Cartao>
        <Cartao>
          <h2 className="!text-2xl">Buscar endereço pelo CEP</h2>
          <p className="mt-2 text-sm">Única consulta externa desta central: o CEP digitado é enviado ao serviço público viacep.com.br.</p>
          <form className="mt-4 grid gap-2" onSubmit={(e) => { e.preventDefault(); buscar() }}>
            <Campo rotulo="CEP" valor={v.cep} mudar={m('cep')} inputMode="numeric" maxLength={9} placeholder="49000-000" />
            <button type="submit" className="btn-ghost min-h-12" disabled={busca.estado === 'buscando'}><Search aria-hidden className="h-4 w-4" /> {busca.estado === 'buscando' ? 'Consultando…' : 'Buscar endereço'}</button>
          </form>
          <div role="status" className="mt-3">
            {busca.estado === 'erro' && <Alerta>{busca.texto}</Alerta>}
            {busca.estado === 'ok' && (
              <>
                <p className="font-semibold text-slate-900">{[busca.dados.logradouro, busca.dados.bairro, `${busca.dados.localidade}/${busca.dados.uf}`, busca.dados.cep].filter(Boolean).join(', ')}</p>
                <BotaoCopiar className="btn-ghost mt-2" texto={[busca.dados.logradouro, busca.dados.bairro, `${busca.dados.localidade}/${busca.dados.uf}`, busca.dados.cep].filter(Boolean).join(', ')} rotulo="Copiar endereço" />
              </>
            )}
          </div>
        </Cartao>
      </div>
    </div>
  )
}
