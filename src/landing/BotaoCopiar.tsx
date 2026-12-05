import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { copiar } from './contato'

export function BotaoCopiar({ texto, rotulo, feito = 'Copiado!', className = 'btn-ghost' }: { texto: string; rotulo: string; feito?: string; className?: string }) {
  const [estado, setEstado] = useState<'ok' | 'falhou' | null>(null)
  useEffect(() => {
    if (!estado) return
    const t = setTimeout(() => setEstado(null), 2500)
    return () => clearTimeout(t)
  }, [estado])
  return (
    <>
    <button type="button" className={className} onClick={async () => setEstado((await copiar(texto)) ? 'ok' : 'falhou')}>
      {estado === 'ok' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span>{estado === 'ok' ? feito : estado === 'falhou' ? 'Não copiou. Selecione o texto' : rotulo}</span>
    </button>
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-[60] flex justify-center">
      <AnimatePresence>
        {estado && (
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-900 shadow-xl backdrop-blur-xl">
            {estado === 'ok' ? feito : 'Não foi possível copiar. Selecione o texto.'}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
    </>
  )
}
