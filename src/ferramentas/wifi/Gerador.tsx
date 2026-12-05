import { useDeferredValue, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { createPortal } from 'react-dom'
import { Download, Eye, EyeOff, FileText, ImagePlus, Printer, ScanLine, TriangleAlert, X } from 'lucide-react'
import { erros, payload, type Seguranca } from './payload'
import { carregarFontes, contraste, desenhar, TAMANHOS, type Placa, type Tamanho } from './placa'
import { comDPI } from './png'

const PALETAS = [
  { nome: 'Azul Corporativo', cor: '#1D4ED8', fundo: '#FFFFFF' },
  { nome: 'Preto Executivo', cor: '#0F172A', fundo: '#FFFFFF' },
  { nome: 'Verde Esmeralda', cor: '#047857', fundo: '#FFFFFF' },
  { nome: 'Vinho/Dourado', cor: '#6B1226', fundo: '#F6E7B8' },
]
const DPI = 300
const largura = (t: Tamanho) => Math.round((TAMANHOS[t].mm[0] / 25.4) * DPI)

function baixar(blob: Blob, nome: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function Opcao({ marcado, mudar, children }: { marcado: boolean; mudar: (v: boolean) => void; children: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-sm font-medium text-slate-800">
      <input type="checkbox" className="h-5 w-5 accent-blue-600" checked={marcado} onChange={(e) => mudar(e.target.checked)} />
      {children}
    </label>
  )
}

const Erro = ({ id, texto }: { id: string; texto: string }) => (texto ? <p id={id} className="mt-1.5 text-sm font-medium text-rose-700">{texto}</p> : null)

export function Gerador() {
  const [ssid, setSsid] = useState('')
  const [senha, setSenha] = useState('')
  const [seguranca, setSeguranca] = useState<Seguranca>('WPA')
  const [oculta, setOculta] = useState(false)
  const [mostrar, setMostrar] = useState(false)
  const [titulo, setTitulo] = useState('Wi-Fi Visitantes')
  const [subtitulo, setSubtitulo] = useState('Aponte a câmera do seu celular para conectar')
  const [rodape, setRodape] = useState('')
  const [cor, setCor] = useState(PALETAS[0].cor)
  const [fundo, setFundo] = useState(PALETAS[0].fundo)
  const [qrColorido, setQrColorido] = useState(false)
  const [tamanho, setTamanho] = useState<Tamanho>('foto')
  const [logoTopo, setLogoTopo] = useState(true)
  const [logoCentro, setLogoCentro] = useState(false)
  const [teste, setTeste] = useState<{ lido: boolean; codigo: string } | null>(null)
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)
  const [erroLogo, setErroLogo] = useState('')
  const [imprimeSenha, setImprimeSenha] = useState(true)
  const [assinatura, setAssinatura] = useState(true)
  const [visto, setVisto] = useState({ ssid: false, senha: false })
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [impressao, setImpressao] = useState('')
  const previa = useRef<HTMLCanvasElement>(null)
  const arquivo = useRef<HTMLInputElement>(null)

  const rede = { ssid, senha, seguranca, oculta }
  const falhas = erros(rede)
  const valido = !falhas.ssid && !falhas.senha
  const placa: Placa = {
    codigo: valido ? payload(rede) : null,
    dados: [['Rede', ssid || 'Nome da rede'], ...(seguranca !== 'nopass' && imprimeSenha && senha ? ([['Senha', senha, true]] as Placa['dados']) : [])],
    falta: 'Preencha os dados da rede',
    titulo: titulo.trim() || 'Wi-Fi Visitantes', subtitulo, rodape, cor, fundo, qrColorido, tamanho, logo, logoTopo, logoCentro, assinatura,
  }
  const fraco = qrColorido && contraste(cor, '#FFFFFF') < 4.5
  const textos = titulo + subtitulo + rodape + ssid + senha
  const chave = JSON.stringify({ ...placa, logo: logo?.src })
  const adiada = useDeferredValue(chave)

  useEffect(() => {
    let atual = true
    carregarFontes(textos).then(() => atual && previa.current && desenhar(previa.current, placa, 800))
    return () => {
      atual = false
    }
    // `adiada` resume tudo o que a placa mostra
  }, [adiada])

  // Baixa o gerador de PDF e o leitor de QR antes do clique: depois disso a página funciona sem rede
  useEffect(() => {
    const t = setTimeout(() => Promise.all([import('jspdf'), import('jsqr')]), 1500)
    return () => clearTimeout(t)
  }, [])

  // O que for impresso precisa refletir os dados atuais
  useEffect(() => {
    setImpressao('')
    setTeste(null)
  }, [chave])

  async function enviarLogo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) return setErroLogo('Use uma imagem PNG, JPG, WebP ou SVG.')
    if (f.size > 2 * 1024 * 1024) return setErroLogo('A imagem passa de 2 MB. Reduza e tente de novo.')
    const leitor = new FileReader()
    leitor.onload = () => {
      const img = new Image()
      img.onload = () => {
        setErroLogo('')
        setLogo(img)
      }
      img.onerror = () => setErroLogo('Não foi possível abrir essa imagem.')
      img.src = leitor.result as string
    }
    leitor.readAsDataURL(f)
  }

  async function gerar(tipo: 'pdf' | 'png' | 'imprimir' | 'testar') {
    setVisto({ ssid: true, senha: true })
    if (!valido) return document.getElementById(falhas.ssid ? 'ssid' : 'senha')!.focus()
    setOcupado(true)
    setAviso('')
    try {
      await carregarFontes(textos)
      const canvas = document.createElement('canvas')
      desenhar(canvas, placa, largura(tamanho))
      // o nome do arquivo leva a rede, nunca a senha
      const nome = `placa-wifi-${ssid.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'rede'}-${tamanho}`
      if (tipo === 'testar') {
        // lê de volta a própria imagem, como a câmera faria, sobre fundo branco
        const { default: jsQR } = await import('jsqr')
        const amostra = document.createElement('canvas')
        amostra.width = 900
        amostra.height = Math.round((900 * canvas.height) / canvas.width)
        const c = amostra.getContext('2d')!
        c.fillStyle = '#FFFFFF'
        c.fillRect(0, 0, amostra.width, amostra.height)
        c.drawImage(canvas, 0, 0, amostra.width, amostra.height)
        const { data, width, height } = c.getImageData(0, 0, amostra.width, amostra.height)
        const codigo = placa.codigo!
        const achado = jsQR(data, width, height, { inversionAttempts: 'dontInvert' })
        const bytes = new TextEncoder().encode(codigo)
        return setTeste({ codigo, lido: !!achado && achado.binaryData.length === bytes.length && achado.binaryData.every((v, i) => v === bytes[i]) })
      }
      if (tipo === 'png') baixar(await comDPI(await new Promise<Blob>((ok, falha) => canvas.toBlob((b) => (b ? ok(b) : falha()), 'image/png')), DPI), `${nome}.png`)
      else if (tipo === 'pdf') {
        const { jsPDF } = await import('jspdf')
        const [l, a] = TAMANHOS[tamanho].mm
        const doc = new jsPDF({ unit: 'mm', format: [l, a], compress: true })
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, l, a, undefined, 'FAST')
        doc.save(`${nome}.pdf`)
      } else return setImpressao(canvas.toDataURL('image/png'))
      setAviso(tipo === 'pdf' ? 'PDF baixado.' : 'PNG baixado.')
    } catch {
      setAviso('Não foi possível gerar o arquivo neste navegador. Tente o outro formato.')
    } finally {
      setOcupado(false)
    }
  }

  const campo = (id: 'ssid' | 'senha') => ({
    id,
    className: 'campo',
    'aria-invalid': visto[id] && !!falhas[id],
    'aria-describedby': visto[id] && falhas[id] ? `erro-${id}` : undefined,
    onBlur: (e: { target: HTMLInputElement }) => e.target.value && setVisto((v) => ({ ...v, [id]: true })),
    autoCapitalize: 'none',
    autoCorrect: 'off',
    spellCheck: false,
  })
  const rotulo = 'block text-sm font-semibold text-slate-900'

  return (
    <div className="faixa grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <form noValidate onSubmit={(e) => { e.preventDefault(); gerar('pdf') }} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={rotulo} htmlFor="ssid">Nome da rede (SSID)</label>
            <input {...campo('ssid')} value={ssid} onChange={(e) => setSsid(e.target.value)} autoComplete="off" placeholder="Ex.: Loja Visitantes" />
            <Erro id="erro-ssid" texto={visto.ssid ? falhas.ssid : ''} />
          </div>
          <div>
            <label className={rotulo} htmlFor="seguranca">Segurança</label>
            <select id="seguranca" className="campo" value={seguranca} onChange={(e) => setSeguranca(e.target.value as Seguranca)}>
              <option value="WPA">WPA/WPA2/WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">Sem Senha (Aberta)</option>
            </select>
          </div>
            <div className="sm:col-span-2">
              <label className={rotulo} htmlFor="senha">Senha</label>
              <div className="flex gap-2">
                <input {...campo('senha')} className="campo disabled:bg-slate-100" disabled={seguranca === 'nopass'} placeholder={seguranca === 'nopass' ? 'Rede aberta não usa senha' : ''} type={mostrar ? 'text' : 'password'} value={seguranca === 'nopass' ? '' : senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" />
                <button type="button" className="toque mt-1.5 grid w-12 shrink-0 place-items-center rounded-xl border border-slate-300 text-slate-700" aria-pressed={mostrar} aria-label="Mostrar senha" onClick={() => setMostrar(!mostrar)}>
                  {mostrar ? <EyeOff aria-hidden className="h-5 w-5" /> : <Eye aria-hidden className="h-5 w-5" />}
                </button>
              </div>
              <Erro id="erro-senha" texto={visto.senha ? falhas.senha : ''} />
              {seguranca === 'WEP' && <p className="mt-1.5 text-sm text-amber-800">WEP é um padrão antigo e fácil de quebrar. Se o roteador permitir, use WPA2 ou WPA3.</p>}
            </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-8">
          <Opcao marcado={oculta} mudar={setOculta}>Rede Oculta (Hidden SSID)</Opcao>
          {seguranca !== 'nopass' && <Opcao marcado={imprimeSenha} mudar={setImprimeSenha}>Exibir senha escrita por extenso na placa abaixo do QR Code</Opcao>}
        </div>

        <div className="mt-6 border-t border-slate-200 pt-6">
          <fieldset>
            <legend className={rotulo}>Formato</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(Object.keys(TAMANHOS) as Tamanho[]).map((t) => (
                <button key={t} type="button" data-formato className="toque rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-800 aria-pressed:border-blue-600 aria-pressed:bg-blue-50 aria-pressed:text-blue-800" aria-pressed={tamanho === t} onClick={() => setTamanho(t)}>{TAMANHOS[t].nome}</button>
              ))}
            </div>
          </fieldset>

          {tamanho === 'qr' ? (
            <p className="mt-3 text-sm">Só o código, com fundo transparente, para aplicar na sua própria arte. Use sobre uma superfície clara e lisa.</p>
          ) : (
            <div className="mt-5 grid gap-5">
              {([['titulo', 'Título', titulo, setTitulo, 60, 'Wi-Fi Visitantes'], ['subtitulo', 'Subtítulo', subtitulo, setSubtitulo, 80, ''], ['rodape', 'Rodapé (opcional)', rodape, setRodape, 60, 'Nome da empresa ou @instagram']] as const).map(([id, nome, valor, mudar, max, dica]) => (
                <div key={id}>
                  <label className={rotulo} htmlFor={id}>{nome}</label>
                  <input id={id} className="campo" value={valor} maxLength={max} placeholder={dica} onChange={(e) => mudar(e.target.value)} />
                </div>
              ))}
            </div>
          )}

          <fieldset className="mt-5">
            <legend className={rotulo}>Paleta de cores</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {PALETAS.map((p) => (
                <button key={p.nome} type="button" aria-pressed={cor === p.cor && fundo === p.fundo} onClick={() => { setCor(p.cor); setFundo(p.fundo) }} className="toque flex items-center gap-2 rounded-xl border border-slate-300 px-3 text-left text-sm font-medium text-slate-800 aria-pressed:border-blue-600 aria-pressed:ring-2 aria-pressed:ring-blue-600/20">
                  <span aria-hidden className="h-6 w-6 shrink-0 rounded-full border-4 ring-1 ring-slate-300" style={{ background: p.cor, borderColor: p.fundo }} />
                  {p.nome}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {([['Cor primária', cor, setCor], ['Cor de fundo', fundo, setFundo]] as const).map(([nome, valor, mudar]) => (
                <label key={nome} className="flex min-h-11 items-center gap-2 text-sm font-medium text-slate-800">
                  <input type="color" value={valor} onChange={(e) => mudar(e.target.value.toUpperCase())} className="h-11 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1" />
                  {nome}
                </label>
              ))}
            </div>
            <Opcao marcado={qrColorido} mudar={setQrColorido}>Pintar o QR Code com a cor primária</Opcao>
            <div role="status">
              {fraco && (
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">
                  <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> Cor clara demais para o QR Code ({contraste(cor, '#FFFFFF').toFixed(1).replace('.', ',')}:1). A câmera pode não ler. Escolha um tom mais escuro ou desmarque a opção.
                </p>
              )}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <input ref={arquivo} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-hidden onChange={enviarLogo} />
            <button type="button" className="btn-ghost" onClick={() => arquivo.current!.click()}><ImagePlus aria-hidden className="h-4 w-4" /> {logo ? 'Trocar logo' : 'Enviar logo (opcional)'}</button>
            {logo && <button type="button" className="btn-ghost" onClick={() => setLogo(null)}><X aria-hidden className="h-4 w-4" /> Remover logo</button>}
          </div>
          <div role="alert"><Erro id="erro-logo" texto={erroLogo} /></div>
          {logo && (
            <div className="mt-2 flex flex-wrap gap-x-8">
              {tamanho !== 'qr' && <Opcao marcado={logoTopo} mudar={setLogoTopo}>Logo no topo da placa</Opcao>}
              <Opcao marcado={logoCentro} mudar={setLogoCentro}>Logo no meio do QR Code</Opcao>
            </div>
          )}
          {tamanho !== 'qr' && <div className="mt-3"><Opcao marcado={assinatura} mudar={setAssinatura}>Mostrar a linha "gerada em databitsistemas.com.br"</Opcao></div>}
        </div>
      </form>

      <div className="lg:sticky lg:top-4">
        <canvas ref={previa} width={800} height={Math.round((800 * TAMANHOS[tamanho].mm[1]) / TAMANHOS[tamanho].mm[0])} role="img" aria-label={`Prévia da placa ${TAMANHOS[tamanho].nome}${ssid ? ` da rede ${ssid}` : ''}`} className={`mx-auto block h-auto max-h-[70dvh] w-auto max-w-full rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 ${tamanho === 'qr' ? 'xadrez' : 'bg-white'}`} />
        <div className="mt-4 grid gap-2">
          <button type="button" className="btn btn-primary min-h-12" disabled={ocupado} onClick={() => gerar('png')}><Download aria-hidden className="h-4 w-4" /> Baixar PNG Alta Resolução (300 DPI)</button>
          <button type="button" className="btn-ghost min-h-12" disabled={ocupado} onClick={() => gerar('imprimir')}><Printer aria-hidden className="h-4 w-4" /> Imprimir / Salvar PDF</button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-ghost min-h-12" disabled={ocupado} onClick={() => gerar('testar')}><ScanLine aria-hidden className="h-4 w-4" /> Testar Leitura</button>
            <button type="button" className="btn-ghost min-h-12" disabled={ocupado} onClick={() => gerar('pdf')}><FileText aria-hidden className="h-4 w-4" /> Baixar PDF</button>
          </div>
        </div>
        <div role="status">
          {teste && (
            <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
              <p className={`font-bold ${teste.lido && !fraco ? 'text-emerald-800' : 'text-amber-900'}`}>
                {!teste.lido ? 'O leitor não conseguiu ler esta imagem. Escureça o QR Code ou tire o logo do meio.' : fraco ? 'Lido na tela, mas o contraste é baixo: no papel a câmera pode falhar.' : 'Leitura conferida: o código devolve os dados digitados.'}
              </p>
              <p className="mt-2 text-slate-700">Conteúdo gravado no QR Code{seguranca !== 'nopass' && !mostrar ? ' (senha oculta)' : ''}:</p>
              <code className="mt-1 block break-all rounded-lg bg-slate-100 p-2 font-mono text-xs text-slate-900">
                {mostrar || seguranca === 'nopass' ? teste.codigo : teste.codigo.replace(/;P:(\\.|[^;\\])*;/, ';P:••••••••;')}
              </code>
            </div>
          )}
        </div>
        <p role="status" className="mt-2 min-h-6 text-center text-sm font-medium text-slate-700">{aviso}</p>
        <p className="text-center text-sm">Antes de distribuir, imprima uma placa e teste com a câmera de um celular.</p>
      </div>

      {impressao &&
        createPortal(
          <div id="print-area">
            <style>{`@page { size: ${TAMANHOS[tamanho].mm[0]}mm ${TAMANHOS[tamanho].mm[1]}mm; margin: 0; }`}</style>
            {/* o diálogo só abre com a imagem pronta */}
            <img src={impressao} alt="" onLoad={() => window.print()} style={{ width: `${TAMANHOS[tamanho].mm[0]}mm`, height: `${TAMANHOS[tamanho].mm[1] - 0.5}mm` }} />
          </div>,
          document.body,
        )}
    </div>
  )
}
