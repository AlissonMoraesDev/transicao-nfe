import { useState } from 'react'
import { Copy } from 'lucide-react'
import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { Alerta, Bancada, BotaoAcao, Campo, useCampos } from '../ui'

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const url = (v: string) => (v.trim() ? (/^https?:\/\//i.test(v.trim()) ? v.trim() : `https://${v.trim()}`) : '')

type Dados = Record<'nome' | 'cargo' | 'empresa' | 'telefone' | 'email' | 'site' | 'logo' | 'cor', string>

/** Tabela com estilos na própria linha: é o que os programas de e-mail respeitam. */
function montar(d: Dados) {
  const linha = (h: string) => (h ? `<div style="margin:2px 0">${h}</div>` : '')
  const link = (href: string, texto: string) => `<a href="${esc(href)}" style="color:${d.cor};text-decoration:none">${esc(texto)}</a>`
  const logo = /^https:\/\//i.test(d.logo.trim()) ? `<td style="padding-right:14px;vertical-align:top"><img src="${esc(d.logo.trim())}" alt="${esc(d.empresa || 'Logo')}" width="72" style="display:block;border:0"></td>` : ''
  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.4;color:#334155"><tr>${logo}<td style="border-top:3px solid ${d.cor};padding-top:8px;vertical-align:top">${linha(`<strong style="font-size:16px;color:#0f172a">${esc(d.nome || 'Seu nome')}</strong>`)}${linha(esc([d.cargo, d.empresa].filter(Boolean).join(' · ')))}${linha(esc(d.telefone))}${linha(d.email && link(`mailto:${d.email.trim()}`, d.email.trim()))}${linha(d.site && link(url(d.site), d.site.trim().replace(/^https?:\/\//i, '')))}</td></tr></table>`
}

export default function Assinatura() {
  const [v, m] = useCampos<Dados>({ nome: '', cargo: '', empresa: '', telefone: '', email: '', site: '', logo: '', cor: '#2563EB' })
  const [aviso, setAviso] = useState('')
  const html = montar(v)
  async function copiarVisual() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([[v.nome, v.cargo, v.empresa, v.telefone, v.email, v.site].filter(Boolean).join('\n')], { type: 'text/plain' }) })])
      setAviso('Assinatura copiada. Cole no campo de assinatura do seu e-mail.')
    } catch {
      setAviso('O navegador não permitiu copiar. Selecione a prévia com o mouse e copie.')
    }
  }
  const campo = (k: keyof Dados, rotulo: string, extra: object = {}) => <Campo rotulo={rotulo} valor={v[k]} mudar={m(k)} {...extra} />
  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <div aria-label="Prévia da assinatura" className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5" dangerouslySetInnerHTML={{ __html: html }} />
          <BotaoAcao principal icone={Copy} onClick={copiarVisual}>Copiar assinatura</BotaoAcao>
          <BotaoCopiar texto={html} rotulo="Copiar código HTML" feito="HTML copiado!" />
          <p role="status" className="text-sm font-semibold text-slate-900">{aviso}</p>
          <Alerta>Envie um e-mail de teste para você antes de usar: cada programa ajusta a formatação do seu jeito.</Alerta>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {campo('nome', 'Nome')}{campo('cargo', 'Cargo')}{campo('empresa', 'Empresa')}{campo('telefone', 'Telefone', { type: 'tel' })}{campo('email', 'E-mail', { type: 'email', autoCapitalize: 'none' })}{campo('site', 'Site', { autoCapitalize: 'none' })}
        {campo('logo', 'Endereço da logo (opcional)', { type: 'url', placeholder: 'https://seusite.com.br/logo.png', className: 'sm:col-span-2', ajuda: 'Precisa ser uma imagem publicada em https. Imagem anexada do computador costuma ser bloqueada.', erro: v.logo && !/^https:\/\//i.test(v.logo.trim()) ? 'Use um endereço que comece com https://.' : '' })}
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-900"><input type="color" value={v.cor} onChange={(e) => m('cor')(e.target.value)} className="h-11 w-14 rounded-lg border border-slate-300 bg-white p-1" /> Cor de destaque</label>
      </div>
    </Bancada>
  )
}
