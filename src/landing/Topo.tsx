import { useEffect, useState } from 'react'
import { Cpu, Mail, Menu, X } from 'lucide-react'
import { EMAIL, mailto, MARCA, TELEFONE, whatsapp } from './contato'

const LINKS = [['software', 'Software & Apps'], ['infraestrutura', 'Infraestrutura & Automação'], ['cases', 'Cenários'], ['metodo', 'Como Trabalhamos'], ['contato', 'Orçamento']]

export function Marca() {
  return (
    <a href={MARCA.url} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-tech text-white"><Cpu className="h-5 w-5" /></span>
      <span className="whitespace-nowrap leading-tight">
        <span className="block font-extrabold text-slate-900">{MARCA.nome}</span>
        <span className="block text-xs text-slate-600">{MARCA.dominio}</span>
      </span>
    </a>
  )
}

/** Menu flutuante em cápsula. */
export function Topo({ irPara }: { irPara: (id: string) => void }) {
  const [aberto, setAberto] = useState(false)
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [])
  const ir = (id: string) => (e: { preventDefault: () => void }) => { e.preventDefault(); setAberto(false); irPara(id) }
  const link = 'rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900'

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2 pt-[env(safe-area-inset-top)]">
      <div className="glass-nav">
        <div className="flex h-16 items-center justify-between gap-2">
          <Marca />
          <nav aria-label="Seções" className="hidden gap-5 whitespace-nowrap xl:flex">
            {LINKS.map(([id, nome]) => <a key={id} href={`#${id}`} onClick={ir(id)} className={`${link} flex min-h-11 items-center`}>{nome}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <a href={mailto()} aria-label={`Enviar e-mail para ${EMAIL}`} title={EMAIL} className="toque hidden place-items-center rounded-xl text-slate-700 hover:bg-slate-100 sm:grid">
              <Mail className="h-5 w-5" />
            </a>
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer" aria-label={`Falar com especialista no WhatsApp ${TELEFONE}`} title={TELEFONE} className="btn btn-whatsapp ima hidden shrink-0 sm:inline-flex">
              <span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-emerald-300" /><span className="h-2 w-2 rounded-full bg-emerald-300" /></span>
              Falar com Especialista
            </a>
            <button type="button" className="toque grid place-items-center rounded-xl text-slate-800 xl:hidden" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(!aberto)}>
              <Menu aria-hidden className={`col-start-1 row-start-1 h-6 w-6 transition-[transform,opacity] duration-300 ${aberto ? 'rotate-90 scale-50 opacity-0' : ''}`} />
              <X aria-hidden className={`col-start-1 row-start-1 h-6 w-6 transition-[transform,opacity] duration-300 ${aberto ? '' : '-rotate-90 scale-50 opacity-0'}`} />
            </button>
          </div>
        </div>
        {aberto && (
          <nav id="menu" aria-label="Seções" className="grid max-h-[calc(100dvh-6rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] gap-2 overflow-y-auto border-t border-slate-200 py-3 xl:hidden">
            {LINKS.map(([id, nome]) => <a key={id} href={`#${id}`} onClick={ir(id)} className={`${link} flex min-h-12 items-center px-2 !text-base`}>{nome}</a>)}
            <a href="/ferramentas/" className={`${link} flex min-h-12 items-center px-2 !text-base`}>Ferramentas grátis</a>
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp mt-2 min-h-12">WhatsApp {TELEFONE}</a>
            <a href={mailto()} className={`${link} flex min-h-12 items-center break-all px-2`}>{EMAIL}</a>
          </nav>
        )}
      </div>
    </header>
  )
}
