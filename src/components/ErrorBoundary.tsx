import { Component, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'

/** Se uma etapa falhar ao carregar ou renderizar, o menu continua funcionando e há como recuperar. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    if (!this.state.falhou) return this.props.children
    return (
      <div role="alert" className="mx-auto max-w-md text-center">
        <h2 className="text-2xl font-bold">Esta etapa não abriu</h2>
        <p className="mt-2 text-slate-600">Recarregue a página para tentar de novo. O checklist salvo neste navegador é mantido.</p>
        <button onClick={() => window.location.reload()} className="btn-primary mt-5">
          <RotateCcw className="h-4 w-4" /> Recarregar página
        </button>
      </div>
    )
  }
}
