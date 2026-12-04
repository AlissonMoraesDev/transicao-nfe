import type { Perfil } from '../../data/content'
import {
  CalendarClock,
  Combine,
  ClipboardCheck,
  GitCompareArrows,
  ListChecks,
  Route,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react'

export type DocTone = 'danger' | 'warn' | 'ok'
export type SlideMeta = { id: string; marca: string; titulo: string; curto: string; icon: LucideIcon; doc: { label: string; tone: DocTone } }

export const SLIDES: SlideMeta[] = [
  { id: 'hero', marca: '14/12', titulo: 'O marco de 14/12/2026', curto: 'Capa', icon: CalendarClock, doc: { label: 'Cupom NFC-e', tone: 'danger' } },
  { id: 'comparativo', marca: '5.929', titulo: 'Antes e depois', curto: 'Comparativo', icon: GitCompareArrows, doc: { label: 'Cupom NFC-e', tone: 'danger' } },
  { id: 'simulador', marca: '55', titulo: 'Simulador de lançamento', curto: 'Simulador', icon: ShoppingCart, doc: { label: 'Pedido emitido', tone: 'warn' } },
  { id: 'fluxo', marca: '03', titulo: 'A operação em 3 momentos', curto: 'Fluxo', icon: Route, doc: { label: 'NF-e 55', tone: 'ok' } },
  { id: 'excecao', marca: 'NF-e', titulo: 'Venda avulsa com NF-e na hora', curto: 'Avulsa', icon: ListChecks, doc: { label: 'NF-e 55', tone: 'ok' } },
  { id: 'encerramento', marca: '5→1', titulo: 'O encerramento objetivo', curto: 'Encerramento', icon: Combine, doc: { label: 'Fatura consolidada', tone: 'ok' } },
  { id: 'checklist', marca: '05', titulo: 'Plano de ação', curto: 'Checklist', icon: ClipboardCheck, doc: { label: 'Fatura consolidada', tone: 'ok' } },
]

export type SlideProps = {
  go: (i: number) => void
  next: () => void
  presenting: boolean
  onPresent: () => void
  segmento: Perfil['id']
  setSegmento: (id: Perfil['id']) => void
}
