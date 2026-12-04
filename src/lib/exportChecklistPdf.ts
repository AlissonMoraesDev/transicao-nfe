import { jsPDF } from 'jspdf'
import {
  CHECKLIST,
  CONSULTORIA,
  DATABIT,
  ORIENTACOES,
  VIGENCIA_LABEL,
  type ChecklistItem,
} from '../data/content'
import { getHostDownloads } from './hostDownloads'

export type PlanoPdfInput = {
  cliente: string
  consultor: string
  feitos: Record<string, boolean>
  itens?: ChecklistItem[]
  emitidoEm?: Date
}

// Paleta para impressão (fundo branco, alto contraste, pouca tinta)
const C = {
  ink: [15, 23, 42] as const,
  text: [51, 65, 85] as const,
  mute: [100, 116, 139] as const,
  line: [226, 232, 240] as const,
  ok: [5, 150, 105] as const,
  okSoft: [236, 253, 245] as const,
  warn: [180, 83, 9] as const,
  warnSoft: [255, 251, 235] as const,
  tech: [37, 99, 235] as const,
}

/** A fonte padrão do jsPDF só cobre o alfabeto latino: emoji e outros alfabetos sairiam embaralhados. */
const textoPdf = (v: string) =>
  v
    .normalize('NFC')
    .replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Monta o PDF (A4, texto vetorial selecionável) do checklist da Etapa 6. */
export function buildChecklistPdf(dados: PlanoPdfInput): jsPDF {
  const input = { ...dados, cliente: textoPdf(dados.cliente), consultor: textoPdf(dados.consultor) }
  const itens = input.itens ?? CHECKLIST
  const emitido = input.emitidoEm ?? new Date()
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  doc.setProperties({
    title: `Plano de Ação - Prontidão ${VIGENCIA_LABEL} - ${input.cliente}`,
    subject: 'NF-e modelo 55 e faturamento por centro de custo (Ajustes SINIEF 32/2025 e 29/2026)',
    author: CONSULTORIA.nome,
    creator: CONSULTORIA.nome,
  })

  const W = 210
  const H = 297
  const M = 16
  const CW = W - M * 2
  let y = M

  const color = (c: readonly number[]) => doc.setTextColor(c[0], c[1], c[2])
  const fill = (c: readonly number[]) => doc.setFillColor(c[0], c[1], c[2])
  const stroke = (c: readonly number[]) => doc.setDrawColor(c[0], c[1], c[2])
  const font = (style: 'normal' | 'bold', size: number) => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
  }
  const ensure = (h: number) => {
    if (y + h > H - 18) {
      doc.addPage()
      y = M
    }
  }

  // ---------- Cabeçalho ----------
  fill(C.ok)
  doc.rect(0, 0, W, 3, 'F')
  y += 2
  font('bold', 9)
  color(C.ink)
  doc.textWithLink(`${DATABIT.nome.toUpperCase()} · ${DATABIT.dominio}`, M, y, { url: DATABIT.url })
  font('normal', 8.5)
  color(C.mute)
  const dataFmt = emitido.toLocaleDateString('pt-BR') + ' ' + emitido.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  doc.text(`Emitido em ${dataFmt}`, W - M, y, { align: 'right' })

  y += 11
  font('bold', 19)
  color(C.ink)
  doc.text('Plano de Ação: Prontidão para 14/12/2026', M, y)
  y += 6.5
  font('normal', 10)
  color(C.text)
  doc.text('NF-e modelo 55 e faturamento por centro de custo · Ajustes SINIEF 32/2025 e 29/2026', M, y)

  // ---------- Caixa de identificação + progresso ----------
  y += 7
  const total = itens.length
  const feitos = itens.filter((i) => input.feitos[i.id]).length
  const pct = Math.round((feitos / total) * 100)
  font('bold', 10.5)
  const linhas = Math.max(
    (doc.splitTextToSize(input.cliente || '-', 70) as string[]).length,
    (doc.splitTextToSize(input.consultor || '-', 60) as string[]).length,
  )
  const extra = (linhas - 1) * 4.5 // nomes longos empurram a barra para baixo
  const boxH = 25 + extra
  stroke(C.line)
  doc.setLineWidth(0.3)
  doc.roundedRect(M, y, CW, boxH, 2.5, 2.5, 'S')

  const col = (label: string, value: string, x: number, w: number) => {
    font('normal', 7.5)
    color(C.mute)
    doc.text(label.toUpperCase(), x, y + 7)
    font('bold', 10.5)
    color(C.ink)
    doc.text(doc.splitTextToSize(value || '-', w) as string[], x, y + 12.5)
  }
  col('Cliente', input.cliente, M + 5, 70)
  col('Consultor responsável', input.consultor, M + 82, 60)

  font('normal', 7.5)
  color(C.mute)
  doc.text('PRONTIDÃO', W - M - 5, y + 7, { align: 'right' })
  font('bold', 16)
  color(pct === 100 ? C.ok : C.ink)
  doc.text(`${pct}%`, W - M - 5, y + 14, { align: 'right' })

  // barra
  const barY = y + 17.5 + extra
  const barW = CW - 10
  fill(C.line)
  doc.roundedRect(M + 5, barY, barW, 2.6, 1.3, 1.3, 'F')
  if (feitos > 0) {
    fill(C.ok)
    doc.roundedRect(M + 5, barY, Math.max(2.6, (barW * feitos) / total), 2.6, 1.3, 1.3, 'F')
  }
  font('normal', 8)
  color(C.mute)
  doc.text(`${feitos} de ${total} etapas concluídas`, M + 5, barY + 6)
  y += boxH + 8

  // ---------- Checklist ----------
  font('bold', 12)
  color(C.ink)
  doc.text('Checklist de implantação', M, y)
  y += 3

  itens.forEach((item, idx) => {
    const done = Boolean(input.feitos[item.id])
    font('normal', 9)
    const desc = doc.splitTextToSize(item.descricao, CW - 14) as string[]
    const h = 7 + desc.length * 4.1 + 9
    ensure(h + 2)
    y += 2.5

    // caixa de seleção
    const bx = M
    const by = y + 1
    stroke(done ? C.ok : C.mute)
    doc.setLineWidth(0.45)
    if (done) {
      fill(C.ok)
      doc.roundedRect(bx, by, 5, 5, 1, 1, 'FD')
      doc.setDrawColor(255, 255, 255)
      doc.setLineWidth(0.7)
      doc.line(bx + 1.1, by + 2.6, bx + 2.2, by + 3.7)
      doc.line(bx + 2.2, by + 3.7, bx + 4, by + 1.4)
    } else {
      doc.roundedRect(bx, by, 5, 5, 1, 1, 'S')
    }

    // título
    font('bold', 11)
    color(C.ink)
    doc.text(`${idx + 1}. ${item.titulo}`, M + 9, y + 4.7)

    // selo de status
    const tag = done ? 'CONCLUÍDO' : 'PENDENTE'
    font('bold', 7)
    const tw = doc.getTextWidth(tag) + 5
    fill(done ? C.okSoft : C.warnSoft)
    doc.roundedRect(W - M - tw, y + 1, tw, 5, 1.2, 1.2, 'F')
    color(done ? C.ok : C.warn)
    doc.text(tag, W - M - tw / 2, y + 4.4, { align: 'center' })

    // descrição
    y += 9.5
    font('normal', 9)
    color(C.text)
    doc.text(desc, M + 9, y)
    y += desc.length * 4.1

    // responsável + data
    font('normal', 8.5)
    color(C.mute)
    doc.text(`Responsável: ${item.responsavel}`, M + 9, y + 0.8)
    doc.text(done ? 'Concluído em: ____/____/2026' : 'Prazo: até 14/12/2026   Concluído em: ____/____/2026', W - M, y + 1, { align: 'right' })
    y += 4.2

    if (idx < itens.length - 1) {
      stroke(C.line)
      doc.setLineWidth(0.2)
      doc.line(M + 9, y, W - M, y)
    }
  })

  // ---------- Orientações ----------
  y += 6.5
  ensure(20)
  font('bold', 12)
  color(C.ink)
  doc.text('Orientações-chave para a equipe', M, y)
  y += 5.5
  ORIENTACOES.forEach((txt, i) => {
    font('normal', 9)
    const lines = doc.splitTextToSize(txt, CW - 8) as string[]
    ensure(lines.length * 4.1 + 3)
    font('bold', 9.5)
    color(C.tech)
    doc.text(`${i + 1}`, M + 1, y)
    font('normal', 9)
    color(C.text)
    doc.text(lines, M + 8, y)
    y += lines.length * 3.9 + 1.6
  })

  // ---------- Assinaturas ----------
  font('normal', 8.5)
  const sw = (CW - 14) / 2
  const assCliente = doc.splitTextToSize(input.cliente || ' ', sw) as string[]
  const assConsultor = doc.splitTextToSize(input.consultor, sw) as string[]
  ensure(14 + Math.max(assCliente.length, assConsultor.length) * 4)
  y += 11
  stroke(C.mute)
  doc.setLineWidth(0.3)
  doc.line(M, y, M + sw, y)
  doc.line(M + sw + 14, y, W - M, y)
  font('normal', 8.5)
  color(C.mute)
  doc.text('Gestor responsável (cliente)', M, y + 4.5)
  doc.text(assCliente, M, y + 8.5)
  doc.text(`Consultor ${DATABIT.nome}`, M + sw + 14, y + 4.5)
  doc.text(assConsultor, M + sw + 14, y + 8.5)

  // ---------- Rodapé em todas as páginas ----------
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    stroke(C.line)
    doc.setLineWidth(0.2)
    doc.line(M, H - 14, W - M, H - 14)
    font('normal', 7.5)
    color(C.mute)
    doc.textWithLink(`Desenvolvido por ${DATABIT.nome} — ${DATABIT.dominio} | ${DATABIT.area}`, M, H - 9.5, { url: DATABIT.url })
    doc.text(CONSULTORIA.contato, M, H - 5.5)
    doc.text(`Página ${p} de ${pages}`, W - M, H - 5.5, { align: 'right' })
  }

  return doc
}

export function nomeArquivoPlano(cliente: string) {
  const slug = cliente
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
  return `plano-de-acao-nfe-14-12-2026${slug ? '-' + slug : ''}.pdf`
}

export type ExportStatus = 'saved' | 'declined' | 'failed'

/** Gera e baixa o PDF. Dentro do host de artifacts usa o canal de downloads dele. */
export async function exportChecklistPdf(input: PlanoPdfInput): Promise<ExportStatus> {
  const doc = buildChecklistPdf(input)
  const name = nomeArquivoPlano(input.cliente)
  const host = await getHostDownloads()
  if (host) {
    try {
      await host.save({ filename: name, data: doc.output('blob') })
      return 'saved'
    } catch (e) {
      return (e as { code?: string })?.code === 'declined' ? 'declined' : 'failed'
    }
  }
  try {
    doc.save(name)
    return 'saved'
  } catch {
    return 'failed'
  }
}
