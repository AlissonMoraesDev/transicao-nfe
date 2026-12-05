import { useEffect, useRef, useState, type DragEvent } from 'react'
import { Download, ImagePlus, Trash2 } from 'lucide-react'
import { dec } from '../regras'
import { apelido, baixar, BotaoAcao, Cartao, Selecao, useCampos } from '../ui'

type Saida = { nome: string; antes: number; blob?: Blob; url?: string; erro?: string }
const tamanho = (b: number) => (b < 1024 * 1024 ? `${dec(b / 1024, 1)} KB` : `${dec(b / 1024 / 1024)} MB`)

async function converter(f: File, qualidade: number, maximo: number) {
  const img = await createImageBitmap(f)
  const e = maximo ? Math.min(1, maximo / Math.max(img.width, img.height)) : 1
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * e))
  c.height = Math.max(1, Math.round(img.height * e))
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  img.close()
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/webp', qualidade))
  // alguns navegadores devolvem PNG quando não sabem gravar WebP
  if (!blob || blob.type !== 'image/webp') throw new Error('Este navegador não grava WebP. Use o Chrome, o Edge ou o Firefox.')
  return blob
}

export default function WebP() {
  const [v, m] = useCampos({ qualidade: '0.8', maximo: '0' })
  const [arquivos, setArquivos] = useState<File[]>([])
  const [saidas, setSaidas] = useState<Saida[]>([])
  const [trabalhando, setTrabalhando] = useState(false)
  const [aviso, setAviso] = useState('')
  const entrada = useRef<HTMLInputElement>(null)

  function receber(lista: FileList | null) {
    const todos = [...(lista ?? [])]
    const bons = todos.filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type) && f.size <= 25 * 1024 * 1024)
    setAviso(bons.length < todos.length ? `${todos.length - bons.length} arquivo(s) ignorado(s): use PNG, JPG ou WebP de até 25 MB.` : '')
    setArquivos((a) => [...a, ...bons].slice(0, 30))
  }

  useEffect(() => {
    let atual = true
    const urls: string[] = []
    setSaidas([])
    setTrabalhando(arquivos.length > 0)
    ;(async () => {
      // uma de cada vez, para não esgotar a memória do celular
      for (const f of arquivos) {
        let s: Saida
        try {
          const blob = await converter(f, Number(v.qualidade), Number(v.maximo))
          const url = URL.createObjectURL(blob)
          urls.push(url)
          s = { nome: f.name, antes: f.size, blob, url }
        } catch (e) {
          s = { nome: f.name, antes: f.size, erro: e instanceof Error && e.message.includes('WebP') ? e.message : 'Não foi possível abrir esta imagem.' }
        }
        if (!atual) break
        setSaidas((a) => [...a, s])
      }
      if (atual) setTrabalhando(false)
    })()
    return () => {
      atual = false
      urls.forEach(URL.revokeObjectURL)
    }
  }, [arquivos, v])

  const nome = (s: Saida) => `${apelido(s.nome.replace(/\.[^.]+$/, ''), 'imagem')}.webp`
  const prontas = saidas.filter((s) => s.blob)
  const antes = prontas.reduce((t, s) => t + s.antes, 0)
  const depois = prontas.reduce((t, s) => t + s.blob!.size, 0)
  const variacao = (a: number, d: number) => (d <= a ? `${dec((1 - d / a) * 100, 0)}% menor` : `${dec((d / a - 1) * 100, 0)}% maior`)

  return (
    <div className="faixa grid gap-6">
      <div>
        <div onDragOver={(e: DragEvent) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); receber(e.dataTransfer.files) }} className="grid justify-items-center gap-3 rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
          <input ref={entrada} type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { receber(e.target.files); e.target.value = '' }} />
          <BotaoAcao principal icone={ImagePlus} onClick={() => entrada.current!.click()}>Escolher imagens</BotaoAcao>
          <p className="text-sm">ou arraste para cá. Até 30 arquivos PNG, JPG ou WebP.</p>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Selecao rotulo="Qualidade" valor={v.qualidade} mudar={m('qualidade')} opcoes={[['0.92', 'Alta (92)'], ['0.8', 'Equilibrada (80)'], ['0.65', 'Menor arquivo (65)']]} />
          <Selecao rotulo="Maior lado" valor={v.maximo} mudar={m('maximo')} opcoes={[['0', 'Manter o tamanho'], ['2048', '2048 px'], ['1280', '1280 px'], ['800', '800 px']]} />
        </div>
        <p role="status" className="mt-3 text-sm font-semibold text-slate-900">{trabalhando ? `Convertendo ${saidas.length + 1} de ${arquivos.length}…` : aviso}</p>
      </div>
      {saidas.length > 0 && (
        <Cartao>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-slate-900">{prontas.length > 0 && `${tamanho(antes)} → ${tamanho(depois)} (${variacao(antes, depois)})`}</p>
            <div className="flex flex-wrap gap-2">
              <BotaoAcao icone={Download} disabled={trabalhando || !prontas.length} onClick={() => prontas.forEach((s, i) => setTimeout(() => baixar(s.blob!, nome(s)), i * 250))}>Baixar todas</BotaoAcao>
              <BotaoAcao icone={Trash2} onClick={() => { setArquivos([]); setAviso('') }}>Limpar</BotaoAcao>
            </div>
          </div>
          <ul className="mt-3 divide-y divide-slate-200">
            {saidas.map((s, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 py-3">
                {s.url && <img src={s.url} alt="" className="h-14 w-14 rounded-lg border border-slate-200 object-cover" />}
                <div className="min-w-0 flex-1 basis-40">
                  <p className="truncate text-sm font-semibold text-slate-900">{s.nome}</p>
                  <p className="text-sm">{s.erro ?? `${tamanho(s.antes)} → ${tamanho(s.blob!.size)} · ${variacao(s.antes, s.blob!.size)}`}</p>
                </div>
                {s.blob && <BotaoAcao icone={Download} onClick={() => baixar(s.blob!, nome(s))}>.webp</BotaoAcao>}
              </li>
            ))}
          </ul>
        </Cartao>
      )}
    </div>
  )
}
