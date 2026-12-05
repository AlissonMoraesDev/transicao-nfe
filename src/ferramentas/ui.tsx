import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Download, Printer, TriangleAlert } from 'lucide-react'
import QRCode from 'qrcode'

export function baixar(blob: Blob, nome: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export const paraPNG = (c: HTMLCanvasElement) => new Promise<Blob>((ok, falha) => c.toBlob((b) => (b ? ok(b) : falha()), 'image/png'))
export const apelido = (v: string, reserva: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || reserva

/** Estado do formulário em um objeto só. */
export function useCampos<T extends object>(inicial: T) {
  const [v, setV] = useState(inicial)
  const mudar = <K extends keyof T>(k: K) => (valor: T[K]) => setV((a) => ({ ...a, [k]: valor }))
  return [v, mudar, setV] as const
}

type Base = { rotulo: string; valor: string; mudar: (v: string) => void; erro?: string; ajuda?: string; className?: string }

function Moldura({ id, rotulo, erro, ajuda, className, children }: { id: string; rotulo: string; erro?: string; ajuda?: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-900">{rotulo}</label>
      {children}
      {erro ? <p id={`${id}-m`} className="mt-1.5 text-sm font-medium text-rose-700">{erro}</p> : ajuda && <p id={`${id}-m`} className="mt-1.5 text-sm">{ajuda}</p>}
    </div>
  )
}

const aria = (id: string, erro?: string, ajuda?: string) => ({ id, 'aria-invalid': !!erro, 'aria-describedby': erro || ajuda ? `${id}-m` : undefined })

/** O erro só aparece depois que o campo foi preenchido ou abandonado: ninguém é cobrado antes de digitar. */
export function Campo({ rotulo, valor, mudar, erro, ajuda, className, ...resto }: Base & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  const id = useId()
  const [saiu, setSaiu] = useState(false)
  const falha = saiu ? erro : ''
  return (
    <Moldura {...{ id, rotulo, ajuda, className }} erro={falha}>
      <input {...resto} {...aria(id, falha, ajuda)} className="campo" value={valor} onChange={(e) => mudar(e.target.value)} onBlur={() => setSaiu(true)} />
    </Moldura>
  )
}

export function Area({ rotulo, valor, mudar, ajuda, className, linhas = 4 }: Base & { linhas?: number }) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, ajuda, className }}>
      <textarea {...aria(id, '', ajuda)} className="campo py-2.5" rows={linhas} value={valor} onChange={(e) => mudar(e.target.value)} />
    </Moldura>
  )
}

export function Selecao({ rotulo, valor, mudar, opcoes, ajuda, className }: Base & { opcoes: readonly (readonly [string, string])[] }) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, ajuda, className }}>
      <select {...aria(id, '', ajuda)} className="campo" value={valor} onChange={(e) => mudar(e.target.value)}>
        {opcoes.map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
      </select>
    </Moldura>
  )
}

export function Opcao({ marcado, mudar, children }: { marcado: boolean; mudar: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-sm font-medium text-slate-800">
      <input type="checkbox" className="h-5 w-5 shrink-0 accent-blue-600" checked={marcado} onChange={(e) => mudar(e.target.checked)} />
      {children}
    </label>
  )
}

export const Cartao = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 ${className}`}>{children}</div>

/** Formulário à esquerda e resultado à direita; no celular, um abaixo do outro. */
export function Bancada({ children, resultado }: { children: ReactNode; resultado: ReactNode }) {
  return (
    <div className="faixa grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <Cartao>{children}</Cartao>
      <div className="min-w-0 lg:sticky lg:top-4">{resultado}</div>
    </div>
  )
}

export function Alerta({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">
      <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> <span>{children}</span>
    </p>
  )
}

/** Lista de número e rótulo para os resultados das calculadoras. */
export function Numeros({ itens }: { itens: [string, string][] }) {
  return (
    <dl className="divide-y divide-slate-200">
      {itens.map(([r, v]) => (
        <div key={r} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
          <dt className="text-sm">{r}</dt>
          <dd className="num text-xl font-extrabold text-slate-900">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function BotaoAcao({ children, onClick, principal, disabled, icone: Icone }: { children: ReactNode; onClick: () => void; principal?: boolean; disabled?: boolean; icone?: typeof Download }) {
  return (
    <button type="button" className={`${principal ? 'btn btn-primary' : 'btn-ghost'} min-h-12`} onClick={onClick} disabled={disabled}>
      {Icone && <Icone aria-hidden className="h-4 w-4" />} {children}
    </button>
  )
}

/** QR Code com download em PNG (1200 px) e SVG. */
export function CartaoQR({ texto, nome, falta }: { texto: string; nome: string; falta: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [erro, setErro] = useState('')
  useEffect(() => {
    setErro('')
    if (texto && canvas.current) QRCode.toCanvas(canvas.current, texto, { width: 1200, margin: 4 }).then(() => canvas.current?.removeAttribute('style'), () => setErro('Texto longo demais para um QR Code.'))
  }, [texto])
  if (!texto) return <p className="grid aspect-square max-h-72 w-full place-items-center rounded-2xl bg-slate-100 p-6 text-center text-sm font-semibold">{falta}</p>
  if (erro) return <Alerta>{erro}</Alerta>
  return (
    <div className="grid gap-2">
      <canvas ref={canvas} role="img" aria-label="QR Code gerado" className="mx-auto aspect-square w-full max-w-72 rounded-2xl border border-slate-200 bg-white" />
      <div className="grid grid-cols-2 gap-2">
        <BotaoAcao icone={Download} onClick={async () => baixar(await paraPNG(canvas.current!), `${nome}.png`)}>Baixar PNG</BotaoAcao>
        <BotaoAcao icone={Download} onClick={async () => baixar(new Blob([await QRCode.toString(texto, { type: 'svg', margin: 4 })], { type: 'image/svg+xml' }), `${nome}.svg`)}>Baixar SVG</BotaoAcao>
      </div>
    </div>
  )
}

/** Imprime só o conteúdo dado (ou salva em PDF pelo diálogo do navegador). */
export function Imprimir({ children, pagina = 'size: A4; margin: 14mm', rotulo = 'Imprimir / Salvar PDF', principal = true, validar }: { children: ReactNode; pagina?: string; rotulo?: string; principal?: boolean; validar?: () => string }) {
  const [ativo, setAtivo] = useState(false)
  const [erro, setErro] = useState('')
  useEffect(() => {
    if (!ativo) return
    const fim = () => setAtivo(false)
    addEventListener('afterprint', fim, { once: true })
    // espera o conteúdo e as imagens entrarem na página antes de abrir o diálogo
    const t = setTimeout(async () => {
      await Promise.all([...document.querySelectorAll<HTMLImageElement>('#print-area img')].map((i) => i.decode().catch(() => {})))
      window.print()
    }, 60)
    return () => {
      clearTimeout(t)
      removeEventListener('afterprint', fim)
    }
  }, [ativo])
  return (
    <>
      <BotaoAcao principal={principal} icone={Printer} onClick={() => {
        const falha = validar?.() ?? ''
        setErro(falha)
        if (!falha) setAtivo(true)
      }}>{rotulo}</BotaoAcao>
      <p role="alert" className={erro ? 'text-sm font-medium text-rose-700' : 'sr-only'}>{erro}</p>
      {ativo && createPortal(<div id="print-area"><style>{`@page { ${pagina}; }`}</style>{children}</div>, document.body)}
    </>
  )
}

/** Imagem local escolhida pelo visitante, já decodificada. */
export function EnviarImagem({ imagem, mudar, rotulo }: { imagem: HTMLImageElement | null; mudar: (i: HTMLImageElement | null) => void; rotulo: string }) {
  const entrada = useRef<HTMLInputElement>(null)
  const [erro, setErro] = useState('')
  function ler(f?: File) {
    if (!f) return
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) return setErro('Use uma imagem PNG, JPG, WebP ou SVG.')
    if (f.size > 2 * 1024 * 1024) return setErro('A imagem passa de 2 MB. Reduza e tente de novo.')
    const leitor = new FileReader()
    leitor.onload = () => {
      const i = new Image()
      i.onload = () => {
        setErro('')
        mudar(i)
      }
      i.onerror = () => setErro('Não foi possível abrir essa imagem.')
      i.src = leitor.result as string
    }
    leitor.readAsDataURL(f)
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <input ref={entrada} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { ler(e.target.files?.[0]); e.target.value = '' }} />
        <button type="button" className="btn-ghost" onClick={() => entrada.current!.click()}>{imagem ? 'Trocar imagem' : rotulo}</button>
        {imagem && <button type="button" className="btn-ghost" onClick={() => mudar(null)}>Remover</button>}
      </div>
      <p role="alert" className={erro ? 'mt-1.5 text-sm font-medium text-rose-700' : 'sr-only'}>{erro}</p>
    </div>
  )
}
