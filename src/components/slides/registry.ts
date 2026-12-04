import {
  CalendarClock,
  ClipboardCheck,
  GitCompareArrows,
  ListChecks,
  Route,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react'

export type DocTone = 'danger' | 'warn' | 'ok'
export type SlideMeta = { id: string; titulo: string; curto: string; icon: LucideIcon; doc: { label: string; tone: DocTone } }

export const SLIDES: SlideMeta[] = [
  { id: 'hero', titulo: 'O marco de 14/12/2026', curto: 'Capa', icon: CalendarClock, doc: { label: 'Cupom NFC-e', tone: 'danger' } },
  { id: 'comparativo', titulo: 'Antes e depois', curto: 'Comparativo', icon: GitCompareArrows, doc: { label: 'Cupom NFC-e', tone: 'danger' } },
  { id: 'simulador', titulo: 'Simulador: venda por órgão', curto: 'Simulador', icon: ShoppingCart, doc: { label: 'Ordem emitida', tone: 'warn' } },
  { id: 'fluxo', titulo: 'O fluxo em 3 passos', curto: 'Fluxo', icon: Route, doc: { label: 'Ordem conferida', tone: 'warn' } },
  { id: 'excecao', titulo: 'Como o órgão organiza as ordens', curto: 'Organização', icon: ListChecks, doc: { label: 'NF-e 55', tone: 'ok' } },
  { id: 'checklist', titulo: 'Plano de ação', curto: 'Checklist', icon: ClipboardCheck, doc: { label: 'Fatura por órgão', tone: 'ok' } },
]

export type SlideProps = {
  go: (i: number) => void
  next: () => void
  presenting: boolean
  onPresent: () => void
}
