import { Building2, HardHat, Landmark, Truck, Wrench } from 'lucide-react'
import { PERFIS, type Perfil } from '../data/content'

const ICONE = { publico: Landmark, construcao: HardHat, distribuidora: Truck, autopecas: Wrench } as const

type Props = { valor: Perfil['id']; onChange: (id: Perfil['id']) => void; disabled?: boolean }

export function SeletorSegmento({ valor, onChange, disabled }: Props) {
  const atual = PERFIS.find((p) => p.id === valor) ?? PERFIS[0]
  return (
    <div className="mb-4">
      <div role="group" aria-label="Segmento do cliente" className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/80 p-1 lg:grid-cols-4">
        {PERFIS.map((p) => {
          const Icon = ICONE[p.id] ?? Building2
          const on = p.id === atual.id
          return (
            <button
              key={p.id}
              onClick={() => onChange(p.id)}
              aria-pressed={on}
              disabled={disabled}
              className={`toque flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold leading-tight sm:text-sm ${
                on ? 'bg-white text-slate-900 shadow-sm shadow-slate-900/10' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${on ? 'text-blue-600' : ''}`} /> {p.rotulo}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-sm text-slate-600">Exemplo: {atual.exemplo}.</p>
    </div>
  )
}
