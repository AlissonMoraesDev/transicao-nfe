import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { Bancada, Campo, CartaoQR, useCampos } from '../ui'

const PARAMETROS = [
  ['utm_source', 'Origem (utm_source)', 'instagram, google, panfleto', true],
  ['utm_medium', 'Mídia (utm_medium)', 'social, cpc, qrcode', true],
  ['utm_campaign', 'Campanha (utm_campaign)', 'lancamento, natal', true],
  ['utm_term', 'Termo (opcional)', 'palavra-chave', false],
  ['utm_content', 'Conteúdo (opcional)', 'banner-topo', false],
] as const

function montarURL(endereco: string) {
  const t = endereco.trim()
  if (!t || /\s/.test(t)) return null
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`)
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u : null
  } catch {
    return null
  }
}

export default function LinkUTM() {
  const [v, m] = useCampos({ url: '', utm_source: '', utm_medium: '', utm_campaign: '', utm_term: '', utm_content: '' })
  const u = montarURL(v.url)
  const completo = u && PARAMETROS.every(([k, , , obrigatorio]) => !obrigatorio || v[k].trim())
  if (completo) PARAMETROS.forEach(([k]) => (v[k].trim() ? u.searchParams.set(k, v[k].trim()) : u.searchParams.delete(k)))
  const link = completo ? u.toString() : ''
  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <CartaoQR texto={link} nome="qr-utm" falta="Informe o endereço, a origem, a mídia e a campanha" />
          {link && (
            <>
              <code className="block break-all rounded-xl bg-slate-100 p-3 font-mono text-xs text-slate-900">{link}</code>
              <BotaoCopiar texto={link} rotulo="Copiar URL" feito="URL copiada!" className="btn btn-primary min-h-12" />
            </>
          )}
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo className="sm:col-span-2" rotulo="Endereço da página" valor={v.url} mudar={m('url')} erro={u ? '' : 'Informe um endereço como seusite.com.br/pagina.'} type="url" inputMode="url" autoCapitalize="none" placeholder="seusite.com.br/oferta" />
        {PARAMETROS.map(([k, rotulo, dica, obrigatorio]) => (
          <Campo key={k} rotulo={rotulo} valor={v[k]} mudar={m(k)} placeholder={dica} autoCapitalize="none" erro={obrigatorio && !v[k].trim() ? 'Preencha este campo.' : ''} />
        ))}
      </div>
    </Bancada>
  )
}
