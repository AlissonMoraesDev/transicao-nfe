import { ExternalLink } from 'lucide-react'
import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { digitos } from '../regras'
import { Area, Bancada, Campo, CartaoQR, useCampos } from '../ui'

export default function LinkWhatsApp() {
  const [v, m] = useCampos({ numero: '', pais: '55', texto: 'Olá! Vim pelo cartão e quero um orçamento.' })
  const pais = digitos(v.pais)
  let local = digitos(v.numero)
  if (pais === '55' && local.length > 11 && local.startsWith('55')) local = local.slice(2)
  const ok = pais.length > 0 && (pais === '55' ? /^[1-9]{2}\d{8,9}$/.test(local) : local.length >= 6 && local.length <= 14)
  const link = ok ? `https://wa.me/${pais}${local}${v.texto.trim() ? `?text=${encodeURIComponent(v.texto.trim())}` : ''}` : ''
  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <CartaoQR texto={link} nome="qr-whatsapp" falta="Informe o número com DDD" />
          {link && (
            <>
              <code className="block break-all rounded-xl bg-slate-100 p-3 font-mono text-xs text-slate-900">{link}</code>
              <BotaoCopiar texto={link} rotulo="Copiar link" feito="Link copiado!" className="btn btn-primary min-h-12" />
              <a className="btn-ghost min-h-12" href={link} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden className="h-4 w-4" /> Testar no WhatsApp</a>
            </>
          )}
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <Campo rotulo="País" valor={v.pais} mudar={m('pais')} inputMode="numeric" maxLength={4} />
        <Campo rotulo="Número com DDD" valor={v.numero} mudar={m('numero')} erro={ok ? '' : 'Informe o DDD e o número.'} type="tel" inputMode="tel" placeholder="(79) 99999-9999" />
        <Area className="sm:col-span-2" rotulo="Mensagem inicial (opcional)" valor={v.texto} mudar={m('texto')} ajuda="O cliente vê o texto pronto e decide se envia." />
      </div>
    </Bancada>
  )
}
