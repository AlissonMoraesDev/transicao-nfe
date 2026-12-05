import { brl, dec, horasExtras, numero } from '../regras'
import { Alerta, Bancada, Campo, Numeros, Opcao, useCampos } from '../ui'

const n = (v: string) => Math.max(numero(v) || 0, 0)

export default function HorasExtras() {
  const [v, m] = useCampos({ salario: '2200', carga: '220', h50: '10', h100: '', noturnas: '', pct50: '50', pct100: '100', pctNoturno: '20', reduzida: true })
  const r = horasExtras({ salario: n(v.salario), carga: n(v.carga), h50: n(v.h50), h100: n(v.h100), noturnas: n(v.noturnas), pct50: n(v.pct50), pct100: n(v.pct100), pctNoturno: n(v.pctNoturno), reduzida: v.reduzida })
  const campo = (k: Exclude<keyof typeof v, 'reduzida'>, rotulo: string, ajuda?: string) => <Campo rotulo={rotulo} valor={v[k]} mudar={m(k)} inputMode="decimal" ajuda={ajuda} />
  return (
    <Bancada
      resultado={
        <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          {r ? (
            <div role="status">
              <p className="text-sm">Total bruto estimado</p>
              <p className="num text-5xl font-extrabold text-slate-900">{brl(r.total)}</p>
              <Numeros itens={[['Hora normal', brl(r.hora)], [`Hora extra ${dec(n(v.pct50))}%`, brl(r.hora50)], [`Hora extra ${dec(n(v.pct100))}%`, brl(r.hora100)], [`Extras ${dec(n(v.pct50))}% no mês`, brl(r.v50)], [`Extras ${dec(n(v.pct100))}% no mês`, brl(r.v100)], [`Adicional noturno (${dec(r.noturnasPagas)} h)`, brl(r.noturno)]]} />
            </div>
          ) : (
            <p role="status" className="text-sm font-semibold">Informe o salário base e a carga mensal.</p>
          )}
          <Alerta>Estimativa bruta, sem descanso semanal remunerado, reflexos, INSS ou imposto de renda. Hora extra feita à noite soma os dois adicionais e não está incluída aqui. Confira a convenção coletiva e a contabilidade.</Alerta>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {campo('salario', 'Salário base (R$)')}
        {campo('carga', 'Carga mensal (horas)', '220 para 44 horas semanais.')}
        {campo('h50', 'Horas extras em dia comum')}
        {campo('pct50', 'Adicional dessas horas (%)')}
        {campo('h100', 'Horas extras em domingo ou feriado')}
        {campo('pct100', 'Adicional dessas horas (%)')}
        {campo('noturnas', 'Horas noturnas da jornada (relógio)', 'No trabalho urbano, das 22h às 5h.')}
        {campo('pctNoturno', 'Adicional noturno (%)')}
      </div>
      <div className="mt-3"><Opcao marcado={v.reduzida} mudar={m('reduzida')}>Aplicar a hora noturna reduzida (52 min 30 s)</Opcao></div>
    </Bancada>
  )
}
