import type { ReactNode } from 'react'

/** Folha mostrada na tela e repetida na impressão. */
export function Folha({ children }: { children: ReactNode }) {
  return <div className="folha break-words text-sm leading-relaxed text-slate-900">{children}</div>
}
export function Assinaturas({ nomes }: { nomes: string[] }) {
  return (
    <div className="mt-14 grid grid-cols-2 gap-8 break-inside-avoid text-center">
      {nomes.map((n, i) => <p key={i} className="border-t border-slate-900 pt-2">{n}</p>)}
    </div>
  )
}
export const Assinado = () => <p className="mt-8 text-center text-xs text-slate-500">Gerado gratuitamente via DataBIT Sistemas · databitsistemas.com.br</p>
export const hoje = () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
