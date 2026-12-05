import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { subrede } from '../regras'
import { Bancada, Campo, Numeros, Selecao, useCampos } from '../ui'

const PREFIXOS = Array.from({ length: 25 }, (_, i) => [String(i + 8), `/${i + 8}`] as const)

export default function Subnet() {
  const [v, m] = useCampos({ ip: '192.168.1.10', prefixo: '24' })
  const r = subrede(v.ip, Number(v.prefixo))
  const linhas: [string, string][] = r
    ? [['Máscara', r.mascara], ['Máscara curinga', r.curinga], ['Endereço de rede', `${r.rede}/${v.prefixo}`], ['Primeiro host', r.primeiro], ['Último host', r.ultimo], ['Broadcast', r.broadcast ?? 'Não há'], ['IPs no bloco', r.total.toLocaleString('pt-BR')], ['IPs utilizáveis', r.utilizaveis.toLocaleString('pt-BR')]]
    : []
  return (
    <Bancada
      resultado={
        <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          {r ? (
            <>
              <div role="status"><Numeros itens={linhas} /></div>
              <BotaoCopiar texto={linhas.map(([a, b]) => `${a}: ${b}`).join('\n')} rotulo="Copiar resultado" feito="Resultado copiado!" />
            </>
          ) : (
            <p role="status" className="text-sm font-semibold">Informe um IPv4 válido.</p>
          )}
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_8rem]">
        <Campo rotulo="Endereço IPv4" valor={v.ip} mudar={m('ip')} inputMode="decimal" spellCheck={false} erro={r ? '' : 'Use quatro números de 0 a 255, como 192.168.1.10.'} />
        <Selecao rotulo="Prefixo" valor={v.prefixo} mudar={m('prefixo')} opcoes={PREFIXOS} />
      </div>
      <p className="mt-4 text-sm">Em /31, os dois endereços são utilizáveis em enlaces ponto a ponto (RFC 3021). Em /32, há um único host.</p>
    </Bancada>
  )
}
