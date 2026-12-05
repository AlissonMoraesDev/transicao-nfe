import { useEffect, useRef, useState } from 'react'
import JsBarcode from 'jsbarcode'
import { Download } from 'lucide-react'
import { brl, ean13, numero } from '../regras'
import { Alerta, apelido, Area, baixar, Bancada, BotaoAcao, Campo, Imprimir, paraPNG, Selecao, useCampos } from '../ui'

type Formato = 'CODE128' | 'EAN13'
type Item = { codigo: string; nome: string; preco: string }

function svgDe(codigo: string, formato: Formato) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  JsBarcode(s, codigo, { format: formato, width: 2, height: 80, margin: 20, fontSize: 18, background: '#ffffff', lineColor: '#000000', flat: false })
  return new XMLSerializer().serializeToString(s)
}
/** Valida e completa o código; devolve null se o formato não aceitar. */
function preparar(bruto: string, formato: Formato) {
  const t = bruto.trim()
  if (formato === 'EAN13') return ean13(t)
  return /^[\x20-\x7e]{1,40}$/.test(t) ? t : null
}
const dados = (src: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`

export default function Barras() {
  const [v, m] = useCampos({ formato: 'CODE128', codigo: 'PROD-0001', nome: '', preco: '', copias: '12', colunas: '3', lote: '' })
  const formato = v.formato as Formato
  const codigo = preparar(v.codigo, formato)
  const erroCodigo = formato === 'EAN13' ? 'Digite 12 números (o dígito verificador é calculado) ou os 13 corretos.' : 'Use até 40 caracteres, sem acentos.'
  const svg = codigo ? svgDe(codigo, formato) : ''
  const img = useRef<HTMLImageElement>(null)
  const [aviso, setAviso] = useState('')
  useEffect(() => setAviso(''), [svg])

  // uma linha por produto: código;nome;preço. Sem lista, repete o código principal.
  const linhas = v.lote.split('\n').map((l) => l.trim()).filter(Boolean)
  const doLote = linhas.map((l) => {
    const [c = '', nome = '', preco = ''] = l.split(';')
    return { codigo: preparar(c, formato), nome: nome.trim(), preco: preco.trim(), linha: l }
  })
  const ruins = doLote.filter((i) => !i.codigo)
  const copias = Math.min(Math.max(Math.floor(numero(v.copias)) || 1, 1), 200)
  const etiquetas: Item[] = linhas.length
    ? doLote.filter((i) => i.codigo).flatMap((i) => Array<Item>(copias).fill(i as Item)).slice(0, 600)
    : codigo ? Array<Item>(copias).fill({ codigo, nome: v.nome, preco: v.preco }) : []

  async function png() {
    try {
      const i = img.current!
      await i.decode()
      const c = document.createElement('canvas')
      c.width = i.naturalWidth * 4
      c.height = i.naturalHeight * 4
      c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height)
      baixar(await paraPNG(c), `codigo-${apelido(codigo!, 'barras')}.png`)
    } catch {
      setAviso('Não foi possível gerar o PNG. Baixe o SVG.')
    }
  }

  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <div className="grid min-h-48 place-items-center rounded-2xl border border-slate-200 bg-white p-3">
            {svg ? <img ref={img} src={dados(svg)} alt={`Código de barras ${codigo}`} className="max-w-full" /> : <p className="text-center text-sm font-semibold">Digite um código válido</p>}
          </div>
          {svg && (
            <div className="grid grid-cols-2 gap-2">
              <BotaoAcao icone={Download} onClick={png}>Baixar PNG</BotaoAcao>
              <BotaoAcao icone={Download} onClick={() => baixar(new Blob([svg], { type: 'image/svg+xml' }), `codigo-${apelido(codigo!, 'barras')}.svg`)}>Baixar SVG</BotaoAcao>
            </div>
          )}
          <p role="status" className="text-sm text-rose-700">{aviso}</p>
          <Imprimir rotulo={`Imprimir folha com ${etiquetas.length} etiquetas`} pagina="size: A4; margin: 8mm" validar={() => (etiquetas.length ? '' : 'Não há etiqueta válida para imprimir.')}>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${v.colunas}, 1fr)`, gap: '3mm' }}>
              {etiquetas.map((e, i) => (
                <div key={i} style={{ breakInside: 'avoid', textAlign: 'center', border: '0.2mm dashed #999', padding: '2mm', color: '#000' }}>
                  {e.nome && <p style={{ fontSize: '9pt', fontWeight: 700 }}>{e.nome}</p>}
                  <img src={dados(svgDe(e.codigo, formato))} alt="" style={{ maxWidth: '100%', height: '18mm', margin: '0 auto', display: 'block' }} />
                  {numero(e.preco) > 0 && <p style={{ fontSize: '11pt', fontWeight: 800 }}>{brl(numero(e.preco))}</p>}
                </div>
              ))}
            </div>
          </Imprimir>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Selecao rotulo="Padrão" valor={v.formato} mudar={(f) => { m('formato')(f); m('codigo')(f === 'EAN13' ? '789000000001' : 'PROD-0001') }} opcoes={[['CODE128', 'Code128 (uso interno)'], ['EAN13', 'EAN-13 (varejo)']]} />
        <Campo rotulo="Código" valor={v.codigo} mudar={m('codigo')} erro={codigo ? '' : erroCodigo} autoCapitalize="none" spellCheck={false} />
        {formato === 'EAN13' && <div className="sm:col-span-2"><Alerta>Para vender no varejo, o número EAN precisa ser licenciado na GS1 Brasil. Um número inventado serve só para teste.</Alerta></div>}
        <Campo rotulo="Nome na etiqueta (opcional)" valor={v.nome} mudar={m('nome')} maxLength={40} />
        <Campo rotulo="Preço (opcional)" valor={v.preco} mudar={m('preco')} inputMode="decimal" />
        <Campo rotulo="Cópias de cada etiqueta" valor={v.copias} mudar={m('copias')} inputMode="numeric" ajuda="De 1 a 200." />
        <Selecao rotulo="Colunas na folha A4" valor={v.colunas} mudar={m('colunas')} opcoes={[['2', '2'], ['3', '3'], ['4', '4']]} />
        <Area className="sm:col-span-2" rotulo="Vários produtos (opcional)" valor={v.lote} mudar={m('lote')} ajuda="Uma linha por produto: código;nome;preço. Substitui o código acima na folha." />
        {ruins.length > 0 && <div className="sm:col-span-2"><Alerta>{ruins.length} linha(s) com código inválido ficam de fora: {ruins.slice(0, 3).map((r) => r.linha).join(' | ')}</Alerta></div>}
      </div>
    </Bancada>
  )
}
