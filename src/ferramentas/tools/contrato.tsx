import { Area, Alerta, Bancada, Campo, Imprimir, Opcao, Selecao, useCampos } from '../ui'
import { Assinado, Assinaturas, Folha, hoje } from './documento'

const CLAUSULAS = {
  contrato: {
    titulo: 'Contrato de Prestação de Serviço',
    servico: 'O CONTRATADO prestará ao CONTRATANTE o serviço descrito neste instrumento, dentro do prazo combinado entre as partes.',
    pagamento: 'O pagamento será feito no valor e na forma indicados acima. Serviços não previstos serão orçados à parte e só executados com aprovação.',
    garantia: 'O serviço tem garantia contra defeitos de execução pelo prazo indicado, contado da entrega. A garantia não cobre mau uso, intervenção de terceiros ou danos elétricos.',
    geral: 'Qualquer alteração deste contrato deve ser feita por escrito. Fica eleito o foro da comarca da cidade abaixo para resolver dúvidas.',
  },
  termo: {
    titulo: 'Termo de Entrega e Aceite',
    servico: 'O CONTRATADO declara entregue o serviço ou equipamento descrito neste termo.',
    pagamento: 'As condições de pagamento são as indicadas acima e permanecem válidas após a entrega.',
    garantia: 'A garantia começa a contar na data deste termo, pelo prazo indicado, e não cobre mau uso, intervenção de terceiros ou danos elétricos.',
    geral: 'O CONTRATANTE declara ter conferido a entrega e recebido as orientações de uso.',
  },
}
type Tipo = keyof typeof CLAUSULAS

export default function Contrato() {
  const [v, m, set] = useCampos({ tipo: 'contrato', contratado: '', docContratado: '', contratante: '', docContratante: '', objeto: '', valor: '', forma: '', prazo: '90 dias', cidade: '', data: hoje(), marca: true, ...CLAUSULAS.contrato })
  const parte = (nome: string, doc: string, reserva: string) => `${nome || reserva}${doc ? `, CPF/CNPJ ${doc}` : ''}`
  const blocos: [string, string][] = [
    ['Objeto', [v.servico, v.objeto].filter(Boolean).join('\n\n')],
    ['Valor e pagamento', [[v.valor && `Valor: ${v.valor}.`, v.forma && `Forma: ${v.forma}.`].filter(Boolean).join(' '), v.pagamento].filter(Boolean).join('\n\n')],
    ['Garantia', [v.prazo && `Prazo de garantia: ${v.prazo}.`, v.garantia].filter(Boolean).join('\n\n')],
    ['Disposições gerais', v.geral],
  ]
  const folha = (
    <Folha>
      <p className="text-center text-xl font-extrabold uppercase">{v.titulo}</p>
      <p className="mt-5"><strong>CONTRATADO:</strong> {parte(v.contratado, v.docContratado, '________')}.</p>
      <p><strong>CONTRATANTE:</strong> {parte(v.contratante, v.docContratante, '________')}.</p>
      {blocos.filter(([, t]) => t).map(([t, texto], i) => (
        <div key={t} className="mt-4">
          <p className="font-bold">{i + 1}. {t}</p>
          <p className="whitespace-pre-wrap">{texto}</p>
        </div>
      ))}
      <p className="mt-6">{[v.cidade, v.data].filter(Boolean).join(', ')}.</p>
      <Assinaturas nomes={[v.contratado || 'Contratado', v.contratante || 'Contratante']} />
      {v.marca && <Assinado />}
    </Folha>
  )
  const t = (k: 'contratado' | 'docContratado' | 'contratante' | 'docContratante' | 'valor' | 'forma' | 'prazo' | 'cidade' | 'data' | 'titulo', rotulo: string, dica = '') => <Campo rotulo={rotulo} valor={v[k]} mudar={m(k)} placeholder={dica} />
  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <div className="max-h-[60dvh] overflow-auto rounded-2xl border border-slate-200 bg-white p-5" tabIndex={0} aria-label="Prévia do documento">{folha}</div>
          <Imprimir pagina="size: A4; margin: 18mm" validar={() => (!v.contratado.trim() || !v.contratante.trim() || !v.objeto.trim() ? 'Informe o contratado, o contratante e a descrição do serviço.' : '')}>{folha}</Imprimir>
          <Alerta>Modelo simples, sem análise jurídica. Revise as cláusulas e, em contratos de valor ou risco, consulte um advogado.</Alerta>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Selecao rotulo="Modelo" valor={v.tipo} mudar={(x) => set((a) => ({ ...a, tipo: x, ...CLAUSULAS[x as Tipo] }))} opcoes={[['contrato', 'Contrato de serviço'], ['termo', 'Termo de entrega']]} ajuda="Trocar o modelo restaura as cláusulas." />
        {t('titulo', 'Título')}
        {t('contratado', 'Contratado (quem presta)')}{t('docContratado', 'CPF ou CNPJ do contratado')}{t('contratante', 'Contratante (cliente)')}{t('docContratante', 'CPF ou CNPJ do contratante')}
        <Area className="sm:col-span-2" rotulo="Descrição do serviço ou entrega" valor={v.objeto} mudar={m('objeto')} />
        {t('valor', 'Valor', 'R$ 1.500,00')}{t('forma', 'Forma de pagamento', 'PIX, 2 parcelas')}{t('prazo', 'Prazo de garantia')}{t('cidade', 'Cidade')}{t('data', 'Data')}
      </div>
      <div className="mt-6 grid gap-5 border-t border-slate-200 pt-6">
        {([['servico', 'Cláusula do objeto'], ['pagamento', 'Cláusula de pagamento'], ['garantia', 'Cláusula de garantia'], ['geral', 'Disposições gerais']] as const).map(([k, rotulo]) => <Area key={k} linhas={3} rotulo={rotulo} valor={v[k]} mudar={m(k)} />)}
      </div>
      <Opcao marcado={v.marca} mudar={m('marca')}>Mostrar a linha "gerado via DataBIT Sistemas"</Opcao>
    </Bancada>
  )
}
