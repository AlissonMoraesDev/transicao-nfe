import { armazenamentoTB, dec, numero } from '../regras'
import { Alerta, Bancada, Campo, Numeros, Selecao, useCampos } from '../ui'

/* Taxas de referência em Mbps, a 15 quadros por segundo em H.264. Variam com o fabricante e a cena. */
const RESOLUCOES = [['2', 'HD 720p'], ['4', 'Full HD 1080p'], ['6', '4 MP'], ['8', '5 MP'], ['12', '4K / 8 MP']] as const
const CODECS = [['1', 'H.264'], ['0.5', 'H.265'], ['0.35', 'H.265+ (estimativa)']] as const
const n = (v: string) => Math.max(numero(v) || 0, 0)

export default function CFTV() {
  const [v, m] = useCampos({ cameras: '8', resolucao: '4', codec: '0.5', fps: '15', horas: '24', dias: '30', taxa: '' })
  const sugerida = Number(v.resolucao) * Number(v.codec) * (Math.min(n(v.fps) || 15, 60) / 15)
  const mbps = numero(v.taxa) > 0 ? numero(v.taxa) : sugerida
  const cameras = Math.floor(n(v.cameras))
  const tb = armazenamentoTB(mbps, cameras, Math.min(n(v.horas), 24), n(v.dias))
  // o disco nunca é usado por inteiro: reserva de 10% e arredonda para tamanhos comuns
  const hd = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20].find((t) => t >= tb * 1.1)
  return (
    <Bancada
      resultado={
        <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6" role="status">
          <div>
            <p className="text-sm">Armazenamento necessário</p>
            <p className="num text-5xl font-extrabold text-slate-900">{dec(tb)} TB</p>
          </div>
          <Numeros itens={[['HD sugerido (com 10% de reserva)', tb === 0 ? '—' : hd ? `${hd} TB` : `${Math.ceil((tb * 1.1) / 18)} discos de 18 TB`], ['Banda total das câmeras', `${dec(mbps * cameras, 1)} Mbps`], ['Taxa usada por câmera', `${dec(mbps)} Mbps`]]} />
          <Alerta>É uma estimativa. Confira a taxa de bits no manual da câmera, o limite de HD e de banda do gravador e use discos próprios para CFTV.</Alerta>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo rotulo="Quantidade de câmeras" valor={v.cameras} mudar={m('cameras')} inputMode="numeric" />
        <Selecao rotulo="Resolução" valor={v.resolucao} mudar={m('resolucao')} opcoes={RESOLUCOES} />
        <Selecao rotulo="Compressão" valor={v.codec} mudar={m('codec')} opcoes={CODECS} />
        <Campo rotulo="Quadros por segundo" valor={v.fps} mudar={m('fps')} inputMode="numeric" />
        <Campo rotulo="Horas gravadas por dia" valor={v.horas} mudar={m('horas')} inputMode="decimal" ajuda="Com gravação por movimento, informe a média." />
        <Campo rotulo="Dias de gravação guardados" valor={v.dias} mudar={m('dias')} inputMode="numeric" />
        <Campo className="sm:col-span-2" rotulo="Taxa por câmera em Mbps (opcional)" valor={v.taxa} mudar={m('taxa')} inputMode="decimal" placeholder={`Sugerida: ${dec(sugerida)}`} ajuda="Preencha se souber o valor real da sua câmera." />
      </div>
    </Bancada>
  )
}
