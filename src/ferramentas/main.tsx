import { lazy, Suspense, type ComponentType } from 'react'
import { montar } from './comum'

/* Cada página carrega só o código da sua ferramenta. O nome vem de <body data-ferramenta>. */
const TELAS = import.meta.glob<{ default: ComponentType }>('./tools/*.tsx')
const Tela = lazy(TELAS[`./tools/${document.body.dataset.ferramenta}.tsx`])

montar(<Suspense fallback={<p className="faixa">Carregando a ferramenta…</p>}><Tela /></Suspense>)
