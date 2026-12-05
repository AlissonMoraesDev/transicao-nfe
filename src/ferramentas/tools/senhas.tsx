import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { escolher, tempo } from '../regras'
import { Bancada, BotaoAcao, Numeros, Opcao, useCampos } from '../ui'

const GRUPOS = [['minusculas', 'Letras minúsculas', 'abcdefghijklmnopqrstuvwxyz'], ['maiusculas', 'Letras maiúsculas', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], ['numeros', 'Números', '0123456789'], ['simbolos', 'Símbolos', '!@#$%&*()-_=+[]{}?']] as const
const AMBIGUOS = /[O0Il1|]/g
const TENTATIVAS = 1e10

export default function Senhas() {
  const [v, m] = useCampos({ tamanho: 16, minusculas: true, maiusculas: true, numeros: true, simbolos: true, claros: false })
  const [senha, setSenha] = useState('')
  const grupos = GRUPOS.filter(([k]) => v[k]).map(([, , a]) => (v.claros ? a.replace(AMBIGUOS, '') : a))
  const alfabeto = grupos.join('')
  const gerar = () => {
    if (!alfabeto) return setSenha('')
    // sorteia de novo até aparecer ao menos um caractere de cada grupo marcado
    let s: string
    do s = escolher(alfabeto, v.tamanho)
    while (!grupos.every((g) => [...s].some((c) => g.includes(c))))
    setSenha(s)
  }
  useEffect(gerar, [v])
  const bits = alfabeto ? v.tamanho * Math.log2(alfabeto.length) : 0
  const [forca, cor] = bits < 50 ? ['Fraca', '#BE123C'] : bits < 70 ? ['Razoável', '#B45309'] : bits < 90 ? ['Forte', '#047857'] : ['Muito forte', '#047857']
  return (
    <Bancada
      resultado={
        <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          <output aria-label="Senha gerada" className="block min-h-20 break-all rounded-2xl bg-slate-100 p-4 font-mono text-xl text-slate-900">{senha || 'Marque ao menos um grupo'}</output>
          <div role="status">
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full transition-[width]" style={{ width: `${Math.min(bits, 100)}%`, background: cor }} /></div>
            <Numeros itens={[['Força', alfabeto ? forca : '—'], ['Entropia', `${Math.round(bits)} bits`], ['Tempo médio para quebrar', alfabeto ? tempo(2 ** (bits - 1) / TENTATIVAS) : '—']]} />
          </div>
          <p className="text-sm">Tempo calculado para um ataque de 10 bilhões de tentativas por segundo, por força bruta. Vazamentos e golpes não entram na conta.</p>
          {senha && <BotaoCopiar texto={senha} rotulo="Copiar senha" feito="Senha copiada!" className="btn btn-primary min-h-12" />}
          <BotaoAcao icone={RefreshCw} onClick={gerar}>Gerar outra</BotaoAcao>
        </div>
      }
    >
      <label htmlFor="tamanho" className="block text-sm font-semibold text-slate-900">Tamanho: {v.tamanho} caracteres</label>
      <input id="tamanho" type="range" min={8} max={64} value={v.tamanho} onChange={(e) => m('tamanho')(Number(e.target.value))} className="h-11 w-full accent-blue-600" />
      <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {GRUPOS.map(([k, nome]) => <Opcao key={k} marcado={v[k]} mudar={m(k)}>{nome}</Opcao>)}
        <Opcao marcado={v.claros} mudar={m('claros')}>Evitar caracteres parecidos (O, 0, I, l, 1)</Opcao>
      </div>
    </Bancada>
  )
}
