// Integração opcional com o host de artifacts do Claude (sandbox sem download direto).
// Fora desse ambiente, retorna null e o app usa o download normal do navegador.
type DownloadsNs = { save: (r: { filename: string; data: Blob }) => Promise<{ status: string }> }

let pending: Promise<DownloadsNs | null> | null = null

export function getHostDownloads(): Promise<DownloadsNs | null> {
  if (!pending) {
    const host = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude
    pending = host?.use
      ? (host.use('downloads') as Promise<DownloadsNs | null>).catch(() => null)
      : Promise.resolve(null)
  }
  return pending
}

/** true quando a página roda dentro do host (onde window.print é bloqueado). */
export const isEmbeddedHost = () =>
  Boolean((window as unknown as { claude?: unknown }).claude) || window.self !== window.top
