export const MARCA = { nome: 'DataBIT Sistemas', url: 'https://databitsistemas.com.br', dominio: 'databitsistemas.com.br' }
export const TELEFONE = '(79) 98156-6286'
export const EMAIL = 'alissonmoraesdev@gmail.com'

export const MENSAGEM_HERO = 'Olá! Visitei a página da DataBIT Sistemas e gostaria de conversar sobre um projeto ou consultoria.'
export const MENSAGEM_PADRAO = 'Olá! Gostaria de solicitar uma consultoria / orçamento com a DataBIT Sistemas.'

/** Lê utm_source e utm_campaign na chegada e guarda durante a visita. Só letras, números, ponto, hífen e sublinhado. */
function lerOrigem() {
  if (typeof window === 'undefined') return ''
  const q = new URLSearchParams(window.location.search)
  const valor = ['utm_source', 'utm_campaign']
    .map((k) => [k, (q.get(k) ?? '').replace(/[^\p{L}\p{N}._-]+/gu, ' ').trim().slice(0, 60)])
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ')
  try {
    if (valor) sessionStorage.setItem('databit-origem', valor)
    return valor || sessionStorage.getItem('databit-origem') || ''
  } catch {
    return valor // armazenamento bloqueado: vale só para esta carga
  }
}

export const ORIGEM = lerOrigem()
const comOrigem = (texto: string) => (ORIGEM ? `${texto}${texto ? '\n\n' : ''}[origem: ${ORIGEM}]` : texto)

export const whatsapp = (texto = MENSAGEM_PADRAO) => `https://wa.me/5579981566286?text=${encodeURIComponent(comOrigem(texto))}`

export const mailto = (assunto = '', corpo = '') => {
  const texto = comOrigem(corpo)
  const partes = [assunto && `subject=${encodeURIComponent(assunto)}`, texto && `body=${encodeURIComponent(texto.replace(/\n/g, '\r\n'))}`].filter(Boolean)
  return `mailto:${EMAIL}${partes.length ? `?${partes.join('&')}` : ''}`
}

/** Copia com a API moderna e, onde ela é bloqueada (HTTP, webviews), com o método antigo. */
export async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = texto
    area.readOnly = true
    area.style.cssText = 'position:fixed;opacity:0;font-size:16px'
    const antes = document.activeElement as HTMLElement | null
    document.body.append(area)
    area.select()
    area.setSelectionRange(0, texto.length)
    const ok = document.execCommand('copy')
    area.remove()
    antes?.focus({ preventScroll: true })
    return ok
  }
}

export const INTERESSES = [
  'Desenvolvimento de Sistema / Plataforma',
  'Aplicativo Web / Mobile',
  'Integração / API',
  'Infraestrutura de TI & Redes',
  'Consultoria em TI',
  'Automação Comercial',
  'Automação Residencial',
  'Segurança Eletrônica (CFTV / Acesso)',
]
