import { MessageCircle, Plus, Trash2 } from 'lucide-react'
import { whatsapp } from '../../landing/contato'
import { brl, dec, numero } from '../regras'
import { Bancada, BotaoAcao, Campo, Numeros, useCampos } from '../ui'

type Item = { id: number; nome: string; watts: string; qtd: string }
const PRONTOS = [['Computador', '250'], ['Monitor', '30'], ['Roteador ou ONT', '15'], ['Switch', '30'], ['DVR / NVR', '40'], ['Câmera IP', '8'], ['Impressora térmica', '60'], ['Servidor pequeno', '350']]
let proximo = 3
const n = (v: string) => Math.max(numero(v) || 0, 0)

export default function Nobreak() {
  const [v, m, set] = useCampos({ itens: [{ id: 1, nome: 'Computador', watts: '250', qtd: '1' }, { id: 2, nome: 'Roteador ou ONT', watts: '15', qtd: '1' }] as Item[], horas: '10', dias: '26', tarifa: '1', fp: '0,7', folga: '20' })
  const itens = (f: (a: Item[]) => Item[]) => set((a) => ({ ...a, itens: f(a.itens) }))
  const watts = v.itens.reduce((s, i) => s + n(i.watts) * n(i.qtd), 0)
  const fp = Math.min(Math.max(numero(v.fp) || 0.7, 0.1), 1)
  const va = watts / fp
  const comFolga = va * (1 + n(v.folga) / 100)
  const kwh = (watts * Math.min(n(v.horas), 24) * Math.min(n(v.dias), 31)) / 1000
  const mensagem = `Olá! Usei a calculadora de nobreak da DataBIT: carga de ${dec(watts, 0)} W, cerca de ${dec(comFolga, 0)} VA com folga. Quero ajuda com o projeto.`
  return (
    <Bancada
      resultado={
        <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          <div role="status">
            <p className="text-sm">Capacidade recomendada do nobreak</p>
            <p className="num text-5xl font-extrabold text-slate-900">{dec(Math.ceil(comFolga), 0)} VA</p>
            <Numeros itens={[['Carga somada', `${dec(watts, 0)} W`], [`Mínimo com fator ${dec(fp)}`, `${dec(Math.ceil(va), 0)} VA`], ['Consumo por mês', `${dec(kwh, 1)} kWh`], ['Custo estimado por mês', brl(kwh * n(v.tarifa))]]} />
          </div>
          <p className="text-sm">Estimativa de potência, não de autonomia: o tempo sem energia depende das baterias do modelo.</p>
          <a className="btn pilula btn-whatsapp" href={whatsapp(mensagem)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden className="h-5 w-5" /> Pedir projeto de infraestrutura</a>
        </div>
      }
    >
      <ul className="grid gap-4">
        {v.itens.map((i, k) => (
          <li key={i.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 border-b border-slate-200 pb-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
            {(['nome', 'watts', 'qtd'] as const).map((c) => (
              <Campo key={c} className={c === 'nome' ? 'col-span-3 sm:col-span-1' : ''} rotulo={c === 'nome' ? 'Equipamento' : c === 'watts' ? 'Watts' : 'Qtd.'} valor={i[c]} inputMode={c === 'nome' ? 'text' : 'decimal'} mudar={(x) => itens((a) => a.map((y) => (y.id === i.id ? { ...y, [c]: x } : y)))} />
            ))}
            <button type="button" aria-label={`Remover ${i.nome || `item ${k + 1}`}`} className="toque grid h-12 w-12 place-items-center rounded-xl border border-slate-300 text-slate-700" onClick={() => itens((a) => a.filter((y) => y.id !== i.id))}><Trash2 aria-hidden className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-semibold text-slate-900">Adicionar equipamento (potência típica, confira na etiqueta)</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {PRONTOS.map(([nome, w]) => <BotaoAcao key={nome} onClick={() => itens((a) => [...a, { id: proximo++, nome, watts: w, qtd: '1' }])}>{nome}</BotaoAcao>)}
        <BotaoAcao icone={Plus} onClick={() => itens((a) => [...a, { id: proximo++, nome: '', watts: '', qtd: '1' }])}>Outro</BotaoAcao>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Campo rotulo="Fator de potência" valor={v.fp} mudar={m('fp')} inputMode="decimal" />
        <Campo rotulo="Folga para crescer (%)" valor={v.folga} mudar={m('folga')} inputMode="decimal" />
        <Campo rotulo="Horas ligado por dia" valor={v.horas} mudar={m('horas')} inputMode="decimal" />
        <Campo rotulo="Dias por mês" valor={v.dias} mudar={m('dias')} inputMode="numeric" />
        <Campo rotulo="Tarifa de energia (R$/kWh)" valor={v.tarifa} mudar={m('tarifa')} inputMode="decimal" ajuda="Veja o valor na sua conta de luz." />
      </div>
    </Bancada>
  )
}
