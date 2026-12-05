import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { apelido, Area, baixar, Bancada, BotaoAcao, Campo, EnviarImagem, Imprimir, Opcao, paraPNG, Selecao, useCampos } from '../ui'
import { carregarFontes, sobre } from '../wifi/placa'
import { comDPI } from '../wifi/png'

type Simbolo = 'camera' | 'wifi' | 'restrito' | 'atencao'
const MODELOS: Record<string, { nome: string; titulo: string; texto: string; simbolo: Simbolo; cor: string }> = {
  monitorado: { nome: 'Ambiente Monitorado 24h', titulo: 'Ambiente monitorado 24h', texto: 'Este local é gravado por câmeras de segurança.', simbolo: 'camera', cor: '#B91C1C' },
  wifi: { nome: 'Wi-Fi Clientes', titulo: 'Wi-Fi para clientes', texto: 'Peça a senha no balcão.', simbolo: 'wifi', cor: '#1D4ED8' },
  restrito: { nome: 'Acesso Restrito', titulo: 'Acesso restrito', texto: 'Somente pessoas autorizadas.', simbolo: 'restrito', cor: '#B91C1C' },
  aviso: { nome: 'Aviso Personalizado', titulo: 'Atenção', texto: 'Escreva aqui o seu aviso.', simbolo: 'atencao', cor: '#FACC15' },
}
const CORES = [['#B91C1C', 'Vermelho'], ['#FACC15', 'Amarelo'], ['#1D4ED8', 'Azul'], ['#047857', 'Verde'], ['#0F172A', 'Preto']] as const

function simbolo(c: CanvasRenderingContext2D, tipo: Simbolo, x: number, y: number) {
  c.save()
  c.translate(x, y)
  c.lineWidth = 30
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  if (tipo === 'camera') {
    c.roundRect(-170, -80, 250, 160, 24)
    c.moveTo(80, -20)
    c.lineTo(170, -70)
    c.lineTo(170, 70)
    c.lineTo(80, 20)
    c.stroke()
    c.beginPath()
    c.arc(-45, 0, 40, 0, Math.PI * 2)
    c.fill()
  } else if (tipo === 'wifi') {
    for (const r of [80, 150, 220]) {
      c.beginPath()
      c.arc(0, 100, r, Math.PI * 1.25, Math.PI * 1.75)
      c.stroke()
    }
    c.beginPath()
    c.arc(0, 95, 26, 0, Math.PI * 2)
    c.fill()
  } else if (tipo === 'restrito') {
    c.arc(0, 0, 140, 0, Math.PI * 2)
    c.stroke()
    c.fillRect(-90, -24, 180, 48)
  } else {
    c.moveTo(0, -135)
    c.lineTo(160, 135)
    c.lineTo(-160, 135)
    c.closePath()
    c.stroke()
    c.fillRect(-16, -45, 32, 100)
    c.beginPath()
    c.arc(0, 90, 20, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

/** Quebra em linhas e reduz o corpo até caber na altura disponível. */
function bloco(c: CanvasRenderingContext2D, t: string, y: number, corpo: number, altura: number, fonte: (n: number) => string) {
  for (let n = corpo; ; n -= 4) {
    c.font = fonte(n)
    const linhas: string[] = []
    for (const paragrafo of t.split('\n')) {
      let l = ''
      for (const p of paragrafo.split(/\s+/)) {
        const tenta = l ? `${l} ${p}` : p
        if (l && c.measureText(tenta).width > 860) { linhas.push(l); l = p } else l = tenta
      }
      linhas.push(l)
    }
    if (n <= 24 || (linhas.length * n * 1.15 <= altura && linhas.every((l) => c.measureText(l).width <= 860))) {
      linhas.forEach((l, i) => c.fillText(l, 500, y + i * n * 1.15, 860))
      return linhas.length * n * 1.15
    }
  }
}

export default function Placas() {
  const [v, m, set] = useCampos({ modelo: 'monitorado', titulo: MODELOS.monitorado.titulo, texto: MODELOS.monitorado.texto, cor: MODELOS.monitorado.cor, rodape: '', marca: true })
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)
  const previa = useRef<HTMLCanvasElement>(null)
  const [imagem, setImagem] = useState('')

  function desenhar(c2: HTMLCanvasElement, largura: number) {
    c2.width = largura
    c2.height = Math.round((largura * 297) / 210)
    const c = c2.getContext('2d')!
    const H = (1000 * 297) / 210
    c.scale(largura / 1000, largura / 1000)
    c.fillStyle = '#FFFFFF'
    c.fillRect(0, 0, 1000, H)
    c.fillStyle = v.cor
    c.fillRect(0, 0, 1000, 620)
    c.fillStyle = c.strokeStyle = sobre(v.cor)
    simbolo(c, MODELOS[v.modelo].simbolo, 500, 230)
    c.textAlign = 'center'
    c.textBaseline = 'top'
    bloco(c, v.titulo.toUpperCase(), 420, 82, 190, (n) => `800 ${n}px "Plus Jakarta Sans", Archivo, sans-serif`)
    c.fillStyle = '#0F172A'
    bloco(c, v.texto, 690, 62, 400, (n) => `700 ${n}px Archivo, sans-serif`)
    if (logo) {
      const l = logo.naturalWidth || 300
      const a = logo.naturalHeight || 150
      const e = Math.min(360 / l, 150 / a)
      c.drawImage(logo, 500 - (l * e) / 2, 1130, l * e, a * e)
    }
    if (v.rodape) bloco(c, v.rodape, 1310, 34, 40, (n) => `700 ${n}px Archivo, sans-serif`)
    if (v.marca) {
      c.fillStyle = '#5A687D'
      bloco(c, 'Placa gerada gratuitamente em databitsistemas.com.br', 1378, 18, 24, (n) => `500 ${n}px Archivo, sans-serif`)
    }
  }
  useEffect(() => {
    let atual = true
    carregarFontes(v.titulo + v.texto + v.rodape).then(() => {
      if (!atual || !previa.current) return
      desenhar(previa.current, 800)
      const c = document.createElement('canvas')
      desenhar(c, 1654)
      setImagem(c.toDataURL('image/png'))
    })
    return () => { atual = false }
  }, [v, logo])

  async function png() {
    const c = document.createElement('canvas')
    desenhar(c, 2480)
    baixar(await comDPI(await paraPNG(c), 300), `placa-${apelido(v.titulo, 'aviso')}.png`)
  }

  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <canvas ref={previa} width={800} height={1131} role="img" aria-label={`Prévia da placa: ${v.titulo}. ${v.texto}`} className="mx-auto block h-auto max-h-[70dvh] w-auto max-w-full rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10" />
          {imagem && <Imprimir pagina="size: A4; margin: 0"><img src={imagem} alt="" style={{ width: '210mm', height: '296.5mm' }} /></Imprimir>}
          <BotaoAcao icone={Download} onClick={png}>Baixar PNG A4 (300 DPI)</BotaoAcao>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Selecao rotulo="Modelo" valor={v.modelo} mudar={(k) => set((a) => ({ ...a, modelo: k, titulo: MODELOS[k].titulo, texto: MODELOS[k].texto, cor: MODELOS[k].cor }))} opcoes={Object.entries(MODELOS).map(([k, x]) => [k, x.nome] as const)} />
        <Selecao rotulo="Cor de alerta" valor={v.cor} mudar={m('cor')} opcoes={CORES} />
        <Campo className="sm:col-span-2" rotulo="Título" valor={v.titulo} mudar={m('titulo')} maxLength={50} />
        <Area className="sm:col-span-2" linhas={3} rotulo="Mensagem" valor={v.texto} mudar={m('texto')} />
        <Campo className="sm:col-span-2" rotulo="Rodapé (opcional)" valor={v.rodape} mudar={m('rodape')} maxLength={60} />
      </div>
      <div className="mt-5"><EnviarImagem imagem={logo} mudar={setLogo} rotulo="Enviar logo (opcional)" /></div>
      <div className="mt-2"><Opcao marcado={v.marca} mudar={m('marca')}>Mostrar a linha "gerada em databitsistemas.com.br"</Opcao></div>
    </Bancada>
  )
}
