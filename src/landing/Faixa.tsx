import { useEffect, useRef, useState } from 'react'
import { siDocker, siLaravel, siNextdotjs, siNodedotjs, siPostgresql, siReact, siTypescript, type SimpleIcon } from 'simple-icons'
import { Atom, Blocks, Braces, Cctv, Cloud, Code2, Container, Database, FileCode2, Fingerprint, Home, Network, Pause, Play, Plug, Router, Server, Smartphone, Store, Waypoints, type LucideIcon } from 'lucide-react'

/** Logotipos do pacote aberto simple-icons (CC0); os demais itens usam ícones genéricos. */
const LOGOS: Record<string, SimpleIcon> = { React: siReact, 'Next.js': siNextdotjs, 'Node.js': siNodedotjs, TypeScript: siTypescript, 'PHP / Laravel': siLaravel, 'React Native': siReact, PostgreSQL: siPostgresql, Docker: siDocker }

const LINHAS: [LucideIcon, string][][] = [
  [[Atom, 'React'], [Blocks, 'Next.js'], [Braces, 'Node.js'], [FileCode2, 'TypeScript'], [Code2, 'PHP / Laravel'], [Smartphone, 'React Native'], [Database, 'PostgreSQL'], [Container, 'Docker'], [Cloud, 'AWS'], [Plug, 'REST APIs']],
  [[Network, 'Redes & VLANs'], [Router, 'Switches Gerenciáveis'], [Waypoints, 'Load Balance'], [Server, 'Servidores Linux / Windows'], [Store, 'Automação Comercial PDV'], [Home, 'Smart Home / IoT'], [Cctv, 'CFTV IP'], [Fingerprint, 'Controle de Acesso']],
]

export function Faixa() {
  const [pausada, setPausada] = useState(false)
  const [fora, setFora] = useState(false)
  const faixa = useRef<HTMLDivElement>(null)
  // Fora da tela a esteira não precisa rodar
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setFora(!e.isIntersecting))
    obs.observe(faixa.current!)
    return () => obs.disconnect()
  }, [])
  return (
    <div ref={faixa} className={`mt-12 space-y-2 sm:mt-16 ${pausada || fora ? 'pausada' : ''}`}>
      <p className="sr-only">Atuamos com: {LINHAS.flat().map(([, t]) => t).join(', ')}.</p>
      {LINHAS.map((linha, n) => (
        <div key={n} className="faixa-rolante" aria-hidden>
          <div className={`trilho ${n ? 'inverso' : ''}`}>
            {/* Duas metades iguais, para o laço não ter emenda; cada uma cobre telas largas */}
            {[...linha, ...linha, ...linha, ...linha].map(([Icone, t], i) => (
              <span key={i} className="tech-marquee-item">
                {LOGOS[t] ? (
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill={`#${LOGOS[t].hex}`}><path d={LOGOS[t].path} /></svg>
                ) : (
                  <Icone className={`h-5 w-5 ${n ? 'text-ok' : 'text-tech'}`} />
                )}
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="flex justify-center motion-reduce:hidden">
        <button type="button" className="toque flex items-center gap-2 rounded-full px-4 text-sm text-slate-600 hover:text-slate-900" onClick={() => setPausada(!pausada)}>
          {pausada ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />} {pausada ? 'Retomar a faixa' : 'Pausar a faixa'}
        </button>
      </div>
    </div>
  )
}
