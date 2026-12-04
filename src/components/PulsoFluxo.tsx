import { motion, useReducedMotion } from 'framer-motion'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

const LINHAS = {
  antes: { nos: ['Cupom NFC-e', 'Barreira 14/12', 'NF-e 5.929'], cor: '#E11D48', descricao: 'Fluxo bloqueado: a NF-e 5.929 não pode mais referenciar o cupom NFC-e a partir de 14/12.' },
  depois: { nos: ['Pedido', 'NF-e 55', 'ERP agrupa', 'Fatura única'], cor: '#059669', descricao: 'Fluxo aprovado: pedido, NF-e 55 na saída, agrupamento no ERP e fatura única.' },
}

/** Pulso de dados percorrendo o caminho: no modo antigo bate na barreira; no novo chega à fatura. */
export function PulsoFluxo({ modo }: { modo: 'antes' | 'depois' }) {
  const { mobile } = useDeviceCapabilities()
  const parado = useReducedMotion()
  const { nos, cor, descricao } = LINHAS[modo]
  const antes = modo === 'antes'
  const [w, h] = mobile ? [320, nos.length * 84] : [1000, 104]
  const pos = nos.map((_, i) => (mobile ? [w / 2, 42 + i * 84] : [110 + (i * 780) / (nos.length - 1), h / 2]))
  const fim = antes ? pos[1] : pos[pos.length - 1]
  const caminho = `M ${pos[0].join(' ')} L ${fim.join(' ')}`
  return (
    <svg key={`${modo}-${mobile}`} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={descricao} className="mb-5 w-full">
      <path d={`M ${pos[0].join(' ')} L ${pos[pos.length - 1].join(' ')}`} stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 6" fill="none" />
      <motion.path d={caminho} stroke={cor} strokeWidth="4" strokeLinecap="round" fill="none" {...({ initial: { pathLength: parado ? 1 : 0 }, animate: { pathLength: 1 } } as object)} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} />
      {!parado &&
        [0, 0.35, 0.7].map((d) => (
          <motion.circle
            key={d}
            r="7"
            fill={cor}
            initial={{ cx: pos[0][0], cy: pos[0][1], opacity: 0 }}
            animate={{ cx: [pos[0][0], fim[0]], cy: [pos[0][1], fim[1]], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, delay: 0.3 + d, repeat: 1, ease: 'easeInOut' }}
          />
        ))}
      {nos.map((n, i) => {
        const barreira = antes && i === 1
        const final = !antes && i === nos.length - 1
        const morto = antes && i === 2
        const [x, y] = pos[i]
        return (
          <motion.g key={n} initial={{ opacity: 0, scale: 0.8 }} animate={barreira && !parado ? { opacity: 1, scale: [0.8, 1, 1.12, 1] } : { opacity: 1, scale: 1 }} transition={{ delay: barreira ? 1.2 : i * 0.25, duration: 0.45 }}>
            <rect x={x - 90} y={y - 24} width="180" height="48" rx="24" fill={barreira || final ? cor : '#FFFFFF'} stroke={morto ? '#CBD5E1' : cor} strokeWidth="2" />
            <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill={barreira || final ? '#FFFFFF' : morto ? '#5A687D' : '#0F172A'} textDecoration={morto ? 'line-through' : undefined}>
              {n}
            </text>
          </motion.g>
        )
      })}
    </svg>
  )
}
