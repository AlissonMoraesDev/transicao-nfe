import QRCode from 'qrcode'

export const TAMANHOS = {
  foto: { nome: 'Balcão 10 × 15', mm: [100, 150] },
  a5: { nome: 'Cartaz A5', mm: [148, 210] },
  a4: { nome: 'A4', mm: [210, 297] },
  qr: { nome: 'Só o QR transparente', mm: [100, 100] },
} as const
export type Tamanho = keyof typeof TAMANHOS

export type Placa = {
  /** null enquanto os dados não são válidos: a prévia não mostra um código que alguém possa imprimir por engano. */
  codigo: string | null
  /** Linhas escritas abaixo do código: rótulo, valor e, para senhas e chaves, letra monoespaçada. */
  dados: [rotulo: string, valor: string, mono?: boolean][]
  /** Texto da prévia enquanto não há código. */
  falta: string
  /** Título usado quando o campo fica vazio. */
  titulo: string
  subtitulo: string
  rodape: string
  cor: string
  fundo: string
  qrColorido: boolean
  tamanho: Tamanho
  logo: HTMLImageElement | null
  logoTopo: boolean
  logoCentro: boolean
  assinatura: boolean
}

const TINTA = '#0F172A'
const SANS = '"Plus Jakarta Sans", Archivo, sans-serif'
const TEXTO = 'Archivo, sans-serif'
const MONO = '"JetBrains Mono", monospace'

const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
/** Branco ou tinta, o que tiver mais contraste sobre a cor escolhida. */
export const sobre = (cor: string) => (contraste(cor, '#FFFFFF') >= contraste(cor, TINTA) ? '#FFFFFF' : TINTA)

export const carregarFontes = (amostra: string) =>
  Promise.all([`800 60px "Plus Jakarta Sans"`, '500 30px Archivo', '700 30px Archivo', '600 40px "JetBrains Mono"'].map((f) => document.fonts.load(f, amostra))).catch(() => [])

/** Quebra por palavras e, se uma palavra não couber sozinha (senhas), por caracteres. */
function quebrar(c: CanvasRenderingContext2D, texto: string, largura: number) {
  const linhas: string[] = []
  let linha = ''
  for (const palavra of texto.split(/(\s+)/)) {
    if (c.measureText(linha + palavra).width <= largura) {
      linha += palavra
      continue
    }
    if (linha.trim()) linhas.push(linha.trimEnd())
    linha = ''
    for (const letra of palavra.trimStart()) {
      if (c.measureText(linha + letra).width > largura) {
        linhas.push(linha)
        linha = ''
      }
      linha += letra
    }
  }
  if (linha.trim()) linhas.push(linha.trimEnd())
  return linhas
}

/** Escreve centralizado, reduzindo o corpo até caber no número de linhas. Devolve a altura usada. */
function escrever(c: CanvasRenderingContext2D, texto: string, y: number, corpo: number, fonte: (n: number) => string, maxLinhas: number, largura = 860) {
  let n = corpo
  let linhas: string[]
  for (;;) {
    c.font = fonte(n)
    linhas = quebrar(c, texto, largura)
    if (linhas.length <= maxLinhas || n <= 16) break
    n -= 2
  }
  linhas.forEach((l, i) => c.fillText(l, 500, y + i * n * 1.15))
  return linhas.length * n * 1.15
}

function desenharLogo(c: CanvasRenderingContext2D, img: HTMLImageElement, cx: number, y: number, maxL: number, maxA: number, margem: number) {
  const l = img.naturalWidth || 300
  const a = img.naturalHeight || 150
  const e = Math.min(maxL / l, maxA / a)
  c.fillStyle = '#FFFFFF'
  c.beginPath()
  c.roundRect(cx - (l * e) / 2 - margem, y, l * e + margem * 2, a * e + margem * 2, margem)
  c.fill()
  c.drawImage(img, cx - (l * e) / 2, y + margem, l * e, a * e)
  return a * e + margem * 2
}

/** QR Code dentro de um quadrado de `lado` unidades, já com a zona de silêncio de 4 módulos. */
function desenharQR(c: CanvasRenderingContext2D, p: Placa, k: number, x: number, y: number, lado: number) {
  const noCentro = p.logoCentro && p.logo
  // com logo por cima, a correção de erro vai ao máximo
  const { modules } = QRCode.create(p.codigo!, { errorCorrectionLevel: noCentro ? 'H' : 'M' })
  // módulos em pixels inteiros: sem frestas nem borrado na impressão
  const celula = Math.floor((lado * k) / (modules.size + 8))
  const x0 = Math.round((x + lado / 2) * k - (celula * modules.size) / 2)
  const y0 = Math.round((y + lado / 2) * k - (celula * modules.size) / 2)
  c.save()
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = p.qrColorido ? p.cor : '#000000'
  for (let l = 0; l < modules.size; l++) for (let col = 0; col < modules.size; col++) if (modules.get(l, col)) c.fillRect(x0 + col * celula, y0 + l * celula, celula, celula)
  c.restore()
  if (noCentro) {
    const util = (celula * modules.size) / k
    const img = p.logo!
    const e = Math.min((util * 0.2) / (img.naturalWidth || 300), (util * 0.2) / (img.naturalHeight || 150))
    const alto = (img.naturalHeight || 150) * e + 16
    desenharLogo(c, img, x + lado / 2, y + lado / 2 - alto / 2, util * 0.2, util * 0.2, 8)
  }
}

/**
 * Desenha a placa em uma folha de 1000 unidades de largura. A mesma função gera a prévia, o PNG e o PDF.
 * `pixels` é a largura final do canvas.
 */
export function desenhar(canvas: HTMLCanvasElement, p: Placa, pixels: number) {
  const [lmm, amm] = TAMANHOS[p.tamanho].mm
  const k = pixels / 1000
  const H = (1000 * amm) / lmm
  canvas.width = pixels
  canvas.height = Math.round(H * k)
  const c = canvas.getContext('2d')!
  c.setTransform(k, 0, 0, k, 0, 0)
  c.textAlign = 'center'
  c.textBaseline = 'top'
  const aviso = (y: number, lado: number) => {
    c.fillStyle = '#F1F5F9'
    c.fillRect(500 - lado / 2, y, lado, lado)
    c.fillStyle = '#475569'
    escrever(c, p.falta, y + lado / 2 - 20, 34, (n) => `700 ${n}px ${TEXTO}`, 2, lado - 80)
  }

  if (p.tamanho === 'qr') {
    if (p.codigo) desenharQR(c, p, k, 0, 0, 1000)
    else aviso(100, 800)
    return
  }

  c.fillStyle = p.fundo
  c.fillRect(0, 0, 1000, H)
  const sobra = H - 1414
  const faixa = 340 + sobra * 0.35
  c.fillStyle = p.cor
  c.fillRect(0, 0, 1000, faixa)

  const logoTopo = p.logoTopo && p.logo
  const topo = logoTopo ? desenharLogo(c, p.logo!, 500, 32, 320, 90, 16) + 32 : 0
  const titulo = p.titulo.trim()
  const corpo = logoTopo ? 62 : 82
  const fonteTitulo = (n: number) => `800 ${n}px ${SANS}`
  // mede fora da folha para centralizar o título no espaço livre da faixa
  const altura = escrever(c, titulo, -2000, corpo, fonteTitulo, 2)
  c.fillStyle = sobre(p.cor)
  escrever(c, titulo, topo + (faixa - topo - altura) / 2 + 4, corpo, fonteTitulo, 2)

  const lado = 600
  const qy = faixa + 30
  // o código sempre sobre branco, qualquer que seja o fundo da placa
  c.fillStyle = '#FFFFFF'
  c.beginPath()
  c.roundRect(500 - lado / 2, qy, lado, lado, 24)
  c.fill()
  if (p.codigo) desenharQR(c, p, k, 500 - lado / 2, qy, lado)
  else aviso(qy + 40, lado - 80)

  const tinta = sobre(p.fundo)
  let y = qy + lado + 24 + sobra * 0.1
  c.fillStyle = tinta
  if (p.subtitulo.trim()) y += escrever(c, p.subtitulo.trim(), y, 34, (n) => `700 ${n}px ${TEXTO}`, 2) + 14
  const dado = (rotulo: string, valor: string, fonte: (n: number) => string) => {
    c.globalAlpha = 0.75
    y += escrever(c, rotulo, y, 22, (n) => `500 ${n}px ${TEXTO}`, 1)
    c.globalAlpha = 1
    y += escrever(c, valor, y, valor.length > 28 ? 30 : 40, fonte, 2) + 8
  }
  p.dados.forEach(([rotulo, valor, mono]) => dado(rotulo, valor, (n) => (mono ? `600 ${n}px ${MONO}` : `800 ${n}px ${SANS}`)))

  if (p.rodape.trim()) escrever(c, p.rodape.trim(), H - (p.assinatura ? 76 : 52), 28, (n) => `700 ${n}px ${TEXTO}`, 1)
  if (p.assinatura) {
    c.globalAlpha = 0.75
    escrever(c, 'Placa gerada gratuitamente em databitsistemas.com.br', H - 32, 18, (n) => `500 ${n}px ${TEXTO}`, 1)
    c.globalAlpha = 1
  }
}
