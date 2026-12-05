import { useState } from 'react'
import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { deBase64, lerJWT, paraBase64 } from '../regras'
import { Alerta, Area, BotaoAcao, Cartao } from '../ui'

const ABAS = [['json', 'JSON'], ['base64', 'Base64'], ['jwt', 'JWT']] as const

function Saida({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-slate-900">{titulo}</p>
      <pre tabIndex={0} aria-label={titulo} className="mt-1.5 max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-100 p-3 font-mono text-xs text-slate-900">{texto}</pre>
      <BotaoCopiar texto={texto} rotulo="Copiar" feito="Copiado!" className="btn-ghost mt-2" />
    </div>
  )
}

function Json() {
  const [entrada, setEntrada] = useState('{"nome":"DataBIT","ativo":true,"itens":[1,2,3]}')
  const [espaco, setEspaco] = useState(2)
  let saida = ''
  let erro = ''
  try {
    if (entrada.trim()) saida = JSON.stringify(JSON.parse(entrada), null, espaco)
  } catch (e) {
    erro = `JSON inválido: ${(e as Error).message}`
  }
  return (
    <>
      <Area rotulo="JSON" linhas={8} valor={entrada} mudar={setEntrada} />
      <div className="mt-2 flex flex-wrap gap-2">
        <BotaoAcao principal={espaco === 2} onClick={() => setEspaco(2)}>Indentar</BotaoAcao>
        <BotaoAcao principal={espaco === 0} onClick={() => setEspaco(0)}>Minificar</BotaoAcao>
      </div>
      <div role="status" className="mt-3">{erro ? <Alerta>{erro}</Alerta> : saida && <p className="text-sm font-bold text-emerald-800">JSON válido.</p>}</div>
      {/\d{16,}/.test(entrada) && saida && <div className="mt-2"><Alerta>Há números com 16 dígitos ou mais: o navegador pode arredondá-los. Confira antes de usar o resultado.</Alerta></div>}
      {saida && <Saida titulo="Resultado" texto={saida} />}
    </>
  )
}

function Base64() {
  const [entrada, setEntrada] = useState('')
  const [modo, setModo] = useState<'codificar' | 'decodificar'>('codificar')
  let saida = ''
  let erro = ''
  try {
    if (entrada) saida = modo === 'codificar' ? paraBase64(entrada) : deBase64(entrada)
  } catch {
    erro = 'Não é um Base64 de texto UTF-8 válido.'
  }
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <BotaoAcao principal={modo === 'codificar'} onClick={() => setModo('codificar')}>Codificar</BotaoAcao>
        <BotaoAcao principal={modo === 'decodificar'} onClick={() => setModo('decodificar')}>Decodificar</BotaoAcao>
      </div>
      <Area rotulo={modo === 'codificar' ? 'Texto' : 'Base64'} linhas={6} valor={entrada} mudar={setEntrada} />
      <div role="alert" className="mt-3">{erro && <Alerta>{erro}</Alerta>}</div>
      {saida && <Saida titulo="Resultado" texto={saida} />}
    </>
  )
}

function Jwt() {
  const [token, setToken] = useState('')
  const r = token.trim() ? lerJWT(token) : null
  const datas = r ? ([['iat', 'Emitido em'], ['nbf', 'Válido a partir de'], ['exp', 'Expira em']] as const).flatMap(([k, nome]) => (typeof r.corpo[k] === 'number' ? [`${nome}: ${new Date((r.corpo[k] as number) * 1000).toLocaleString('pt-BR')}`] : [])) : []
  const vencido = r && typeof r.corpo.exp === 'number' && r.corpo.exp * 1000 < Date.now()
  return (
    <>
      <Area rotulo="Token JWT" linhas={5} valor={token} mudar={setToken} ajuda="Evite colar tokens de produção em computadores compartilhados." />
      <div className="mt-3"><Alerta>A assinatura não é verificada. Decodificar mostra o conteúdo, mas não prova que o token é verdadeiro.</Alerta></div>
      <div role="status" className="mt-3">
        {token.trim() && !r && <Alerta>Não parece um JWT: são esperadas três partes separadas por ponto, com cabeçalho e conteúdo em JSON.</Alerta>}
        {r && <p className="text-sm font-semibold text-slate-900">{[...datas, vencido ? 'Token expirado.' : '', r.assinado ? '' : 'Token sem assinatura.'].filter(Boolean).join(' · ') || 'Token decodificado.'}</p>}
      </div>
      {r && <><Saida titulo="Cabeçalho (header)" texto={JSON.stringify(r.cabecalho, null, 2)} /><Saida titulo="Conteúdo (payload)" texto={JSON.stringify(r.corpo, null, 2)} /></>}
    </>
  )
}

export default function JsonDev() {
  const [aba, setAba] = useState<(typeof ABAS)[number][0]>('json')
  return (
    <div className="faixa">
      <Cartao className="min-w-0">
        <div role="group" aria-label="Função" className="mb-5 flex flex-wrap gap-2">
          {ABAS.map(([id, nome]) => <button key={id} type="button" aria-pressed={aba === id} onClick={() => setAba(id)} className="toque rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-800 aria-pressed:border-blue-600 aria-pressed:bg-blue-50 aria-pressed:text-blue-800">{nome}</button>)}
        </div>
        {/* as três ficam montadas: trocar de aba não apaga o que foi colado */}
        <div hidden={aba !== 'json'}><Json /></div>
        <div hidden={aba !== 'base64'}><Base64 /></div>
        <div hidden={aba !== 'jwt'}><Jwt /></div>
      </Cartao>
    </div>
  )
}
