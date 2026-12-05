import { REGIMES, trabalha, type Regime } from '../regras'
import { Alerta, Area, Campo, Cartao, Imprimir, Opcao, Selecao, useCampos } from '../ui'

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const mesAtual = () => new Date().toLocaleDateString('sv-SE').slice(0, 7)

export default function Escala() {
  const [v, m] = useCampos({ nomes: 'Ana\nBruno\nCarla', regime: '6x1', mes: mesAtual(), inicio: `${mesAtual()}-01`, alternar: true, titulo: 'Escala de trabalho' })
  const nomes = v.nomes.split('\n').map((n) => n.trim()).filter(Boolean).slice(0, 40)
  const [ano, mes] = /^\d{4}-\d{2}$/.test(v.mes) ? v.mes.split('-').map(Number) : [0, 0]
  const dias = ano ? Array.from({ length: new Date(ano, mes, 0).getDate() }, (_, i) => ({ n: i + 1, iso: `${v.mes}-${String(i + 1).padStart(2, '0')}`, semana: new Date(ano, mes - 1, i + 1).getDay() })) : []
  const nomeMes = ano ? new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : ''
  const ciclo = REGIMES[v.regime as Regime][0] + REGIMES[v.regime as Regime][1]
  const pronto = nomes.length > 0 && dias.length > 0 && !!v.inicio
  const grade = (
    <table className="w-full border-collapse text-center text-xs text-slate-900">
      <caption className="mb-2 text-left text-sm font-bold">{v.titulo} · {v.regime} · {nomeMes}</caption>
      <thead>
        <tr>
          <th scope="col" className="sticky left-0 border border-slate-300 bg-white px-2 py-1 text-left">Nome</th>
          {dias.map((d) => <th scope="col" key={d.n} className={`border border-slate-300 px-0.5 py-1 font-semibold ${d.semana === 0 ? 'bg-slate-200' : ''}`}>{d.n}<span className="block font-normal">{SEMANA[d.semana]}</span></th>)}
        </tr>
      </thead>
      <tbody>
        {nomes.map((nome, i) => (
          <tr key={i}>
            <th scope="row" className="sticky left-0 max-w-32 truncate border border-slate-300 bg-white px-2 py-1.5 text-left font-semibold">{nome}</th>
            {dias.map((d) => {
              const t = trabalha(v.regime as Regime, v.inicio, d.iso, v.alternar ? i % ciclo : 0)
              return <td key={d.n} aria-label={`${nome}, dia ${d.n}: ${t === null ? 'sem escala' : t ? 'trabalha' : 'folga'}`} className={`border border-slate-300 px-0.5 ${t === false ? 'bg-amber-100 font-bold' : ''}`}>{t === null ? '' : t ? 'T' : 'F'}</td>
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
  return (
    <div className="faixa grid gap-6">
      <Cartao>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Selecao rotulo="Regime" valor={v.regime} mudar={m('regime')} opcoes={[['6x1', '6x1'], ['5x2', '5x2'], ['12x36', '12x36']]} />
          <Campo rotulo="Mês" type="month" valor={v.mes} mudar={m('mes')} />
          <Campo rotulo="Primeiro dia do ciclo" type="date" valor={v.inicio} mudar={m('inicio')} />
          <Campo rotulo="Título" valor={v.titulo} mudar={m('titulo')} maxLength={60} />
          <Area className="sm:col-span-2 lg:col-span-4" rotulo="Colaboradores (um por linha, até 40)" valor={v.nomes} mudar={m('nomes')} />
        </div>
        <div className="mt-2"><Opcao marcado={v.alternar} mudar={m('alternar')}>Alternar o ciclo entre os colaboradores (folgas em dias diferentes)</Opcao></div>
      </Cartao>
      <Cartao className="min-w-0">
        {pronto ? <div className="overflow-x-auto" tabIndex={0} aria-label="Grade da escala">{grade}</div> : <p className="font-semibold">Informe o mês, a data inicial e ao menos um nome.</p>}
        <p className="mt-2 text-sm">T = trabalha · F = folga · coluna cinza = domingo. No 5x2 o ciclo parte da data inicial: para folgar sábado e domingo, comece numa segunda e desmarque a alternância.</p>
        <div className="mt-4 grid gap-2 sm:max-w-sm">
          <Imprimir pagina="size: A4 landscape; margin: 10mm" validar={() => (pronto ? '' : 'Preencha a escala antes de imprimir.')}><div className="folha">{grade}<p className="mt-3 text-xs">T = trabalha · F = folga</p></div></Imprimir>
        </div>
        <div className="mt-4"><Alerta>A grade só repete o ciclo. Não verifica descanso semanal aos domingos, feriados, intervalos nem a convenção coletiva: confira a legislação vigente antes de publicar a escala.</Alerta></div>
      </Cartao>
    </div>
  )
}
