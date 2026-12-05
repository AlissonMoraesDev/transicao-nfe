import { montar } from './comum'

const CHAVE = 'databit-favoritas'
const todos = <T extends Element>(s: string, em: ParentNode = document) => [...em.querySelectorAll<T & HTMLElement>(s)]
const cartoes = todos<HTMLLIElement>('li[data-item]')
const filtros = todos<HTMLButtonElement>('button[data-filtro]')
const secoes = todos('section[data-categoria]')
const busca = document.getElementById('busca') as HTMLInputElement
const favoritas = document.getElementById('favoritas')!
const lista = favoritas.querySelector('ul')!
const achados = document.getElementById('achados')!
const existentes = new Set(cartoes.map((c) => c.dataset.item!))
const normal = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
let filtro = 'todas'

function ler(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => existentes.has(x)) : []
  } catch {
    return [] // armazenamento bloqueado ou conteúdo estragado
  }
}
let marcadas = ler()

const combina = (c: HTMLElement) => {
  const alvo = normal(c.dataset.busca!)
  return normal(busca.value).split(/\s+/).filter(Boolean).every((p) => alvo.includes(p))
}

function desenhar() {
  const procurando = busca.value.trim() !== ''
  lista.replaceChildren(...marcadas.map((id) => cartoes.find((c) => c.dataset.item === id)!.cloneNode(true) as HTMLElement))
  todos<HTMLButtonElement>('button[data-estrela]').forEach((b) => {
    b.hidden = false
    b.setAttribute('aria-pressed', String(marcadas.includes(b.dataset.estrela!)))
  })
  todos<HTMLLIElement>('li[data-item]').forEach((c) => (c.hidden = !combina(c)))
  secoes.forEach((s) => (s.hidden = filtro === 'favoritos' || (filtro !== 'todas' && s.dataset.categoria !== filtro) || !s.querySelector('li:not([hidden])')))
  const nasFavoritas = lista.querySelectorAll('li:not([hidden])').length
  // na aba Todas o bloco aparece no topo; durante a busca sai, para não repetir resultados
  favoritas.hidden = !(filtro === 'favoritos' || (filtro === 'todas' && !procurando && marcadas.length > 0))
  document.getElementById('sem-favoritas')!.hidden = marcadas.length > 0
  filtros.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === filtro)))
  document.querySelector('[data-conta]')!.textContent = `(${marcadas.length})`
  const n = filtro === 'favoritos' ? nasFavoritas : secoes.filter((s) => !s.hidden).reduce((t, s) => t + s.querySelectorAll('li:not([hidden])').length, 0)
  achados.textContent = !procurando ? '' : n ? `${n} ferramenta(s) encontrada(s).` : 'Nada encontrado. Tente outra palavra ou a aba Todas.'
}

filtros.forEach((b) => b.addEventListener('click', () => { filtro = b.dataset.filtro!; desenhar() }))
busca.addEventListener('input', desenhar)
busca.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    busca.value = ''
    desenhar()
  }
  const primeiro = e.key === 'Enter' && busca.value.trim() && todos<HTMLAnchorElement>('main li:not([hidden]) a[data-atalho]').find((a) => a.offsetParent)
  if (primeiro) location.href = primeiro.href
})
addEventListener('keydown', (e) => {
  const digitando = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]')
  if ((e.key === '/' && !digitando && !e.ctrlKey && !e.metaKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
    e.preventDefault()
    busca.focus()
    busca.select()
  }
})
// um ouvinte só: vale também para os cartões copiados no bloco de favoritos
document.querySelector('main')!.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-estrela]')
  if (!b) return
  const id = b.dataset.estrela!
  const naCopia = !!b.closest('#favoritas')
  marcadas = marcadas.includes(id) ? marcadas.filter((x) => x !== id) : [...marcadas, id]
  try {
    localStorage.setItem(CHAVE, JSON.stringify(marcadas))
  } catch {
    // sem armazenamento, os favoritos valem só nesta visita
  }
  // mantém a estrela no mesmo lugar da tela mesmo quando o bloco do topo cresce ou encolhe
  const antes = b.getBoundingClientRect().top
  desenhar()
  const depois = naCopia ? lista.querySelector<HTMLElement>(`[data-estrela="${id}"]`) : b
  if (depois?.offsetParent) {
    depois.focus({ preventScroll: true })
    scrollBy({ top: depois.getBoundingClientRect().top - antes, behavior: 'instant' })
  } else filtros.find((f) => f.dataset.filtro === filtro)!.focus({ preventScroll: true })
})
addEventListener('storage', (e) => {
  if (e.key === CHAVE) {
    marcadas = ler()
    desenhar()
  }
})

// /ferramentas/#pix leva direto à página da ferramenta
function atalho() {
  const alvo = cartoes.map((c) => c.querySelector('a')!).find((a) => `#${a.dataset.atalho}` === location.hash)
  if (alvo) location.replace(alvo.href)
}
addEventListener('hashchange', atalho)
atalho()

desenhar()
montar()
