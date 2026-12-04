import { DATABIT } from '../data/content'

/** Assinatura institucional completa, com link. */
export function Assinatura({ className = '' }: { className?: string }) {
  return (
    <p className={className}>
      Desenvolvido por {DATABIT.nome} —{' '}
      <a href={DATABIT.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 font-semibold underline underline-offset-2">
        {DATABIT.dominio}
      </a>{' '}
      | {DATABIT.area}
    </p>
  )
}
