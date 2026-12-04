// Conteúdo central da apresentação. Edite aqui os dados institucionais da consultoria.

export const VIGENCIA = new Date('2026-12-14T00:00:00-03:00')
export const VIGENCIA_LABEL = '14/12/2026'

export const CONSULTOR_PADRAO = 'Alisson Moraes'

export const CONSULTORIA = {
  nome: CONSULTOR_PADRAO,
  slogan: 'Consultoria em automação comercial para postos e varejo',
  contato: 'alissonmoraesdev@gmail.com · (79) 98156-6286',
}

export const POSTO = {
  razao: 'Auto Posto Litoral Ltda',
  cnpj: '46.320.519/0001-58',
  ie: '24.118.902-3',
  endereco: 'Av. Gov. Lamenha Filho, 1820 · Feitosa · Maceió/AL',
}

export const PREFEITURA = {
  nome: 'Prefeitura Municipal de Vale Verde',
  cnpj: '12.345.678/0001-95',
  indIE: '9 · Não Contribuinte',
  endereco: 'Praça da Matriz, 100 · Centro · Vale Verde/AL · CEP 57230-000',
  email: 'nfe.compras@valeverde.al.gov.br',
}

export type Item = { nome: string; qtd: number; un: 'L' | 'un'; preco: number; cfop: string }

export type Venda = {
  id: 'comb' | 'ofi' | 'loja'
  rotulo: string
  resumo: string
  secretaria: string
  centroCusto: string
  recebedor: string
  /** Dados do caso que vão na nota além da ordem e do empenho */
  detalhes: [string, string][]
  itens: Item[]
  cor: 'rose' | 'amber' | 'sky'
}

// CFOPs de exemplo: o código correto depende do produto e da tributação (confirmar com o contador).
export const VENDAS: Venda[] = [
  {
    id: 'comb',
    rotulo: 'Combustível',
    resumo: 'Diesel S10',
    secretaria: 'Secretaria de Obras e Infraestrutura',
    centroCusto: 'CC 05.02 · Obras',
    recebedor: 'Antônio Marcos Souza',
    detalhes: [
      ['Veículo', 'Caminhão · DEF-4567'],
      ['Hodômetro', '231.078 km'],
    ],
    itens: [{ nome: 'Diesel S10', qtd: 176.4, un: 'L', preco: 6.09, cfop: '5.656' }],
    cor: 'sky',
  },
  {
    id: 'ofi',
    rotulo: 'Óleo e filtro',
    resumo: 'Para ambulância',
    secretaria: 'Secretaria Municipal de Saúde',
    centroCusto: 'CC 02.01 · Saúde',
    recebedor: 'José Carlos Ferreira',
    detalhes: [['Veículo', 'Ambulância · ABC-1234']],
    itens: [
      { nome: 'Óleo lubrificante 15W40', qtd: 6, un: 'L', preco: 38.9, cfop: '5.656' },
      { nome: 'Filtro de óleo', qtd: 1, un: 'un', preco: 52, cfop: '5.405' },
    ],
    cor: 'rose',
  },
  {
    id: 'loja',
    rotulo: 'Água mineral',
    resumo: 'Venda da loja',
    secretaria: 'Secretaria Municipal de Educação',
    centroCusto: 'CC 03.04 · Educação',
    recebedor: 'Maria das Graças Lima',
    detalhes: [['Entrega', 'Retirada na loja']],
    itens: [{ nome: 'Galão de água 20 L', qtd: 15, un: 'un', preco: 14, cfop: '5.405' }],
    cor: 'amber',
  },
]

export const totalVenda = (v: Venda) => Math.round(v.itens.reduce((s, i) => s + i.qtd * i.preco, 0) * 100) / 100

export const qtdFmt = (i: Item) => (i.un === 'L' ? litrosFmt(i.qtd) : `${i.qtd} un`)

export type ChecklistItem = {
  id: string
  titulo: string
  descricao: string
  responsavel: string
}

export const CHECKLIST: ChecklistItem[] = [
  {
    id: 'aviso-orgaos',
    titulo: 'Aviso formal a cada órgão',
    descricao:
      'Informar prefeitura, secretarias e clientes PJ, por ofício e e-mail, que cada venda, de combustível ou de mercadoria, passa a sair em NF-e modelo 55 e que o faturamento será separado por órgão.',
    responsavel: 'Diretoria / Comercial',
  },
  {
    id: 'cadastro-orgaos',
    titulo: 'Cadastro fiscal por órgão',
    descricao:
      'Revisar CNPJ ativo na Receita, Indicador de IE (Prefeituras = 9, Não Contribuinte), endereço completo e e-mail do XML/DANFE. Secretaria ou fundo com CNPJ próprio é cadastrado em separado.',
    responsavel: 'Financeiro / Cadastro',
  },
  {
    id: 'ordens',
    titulo: 'Ordens de fornecimento definidas',
    descricao:
      'Combinar com cada órgão quem autoriza e quem retira, quais produtos, limite por período, número do empenho e, no combustível, placas e motoristas.',
    responsavel: 'Gestor de compras e frota do órgão',
  },
  {
    id: 'pdv',
    titulo: 'PDV emitindo NF-e no ato',
    descricao:
      'Configurar o PDV para emitir NF-e modelo 55 nas vendas a órgãos, exigir ordem válida e pessoa (ou placa) autorizada, e não gerar NF-e que referencie NFC-e.',
    responsavel: 'TI / Fornecedor do sistema',
  },
  {
    id: 'rotina',
    titulo: 'Rotina de conferência e fatura',
    descricao:
      'Treinar a equipe e fixar o calendário: conferir ordens contra NF-es, emitir uma fatura por órgão com as chaves de acesso e enviar para liquidação.',
    responsavel: 'Gerência / Financeiro',
  },
]

export const ORIENTACOES = [
  'A partir de 14/12/2026, é vedada a NF-e de saída que referencie NFC-e, salvo NF-e complementar (Ajuste SINIEF 32/2025, prazo do Ajuste SINIEF 29/2026).',
  'A NFC-e com CNPJ continua permitida para consumidor final (o Ajuste SINIEF 11/2025 foi revogado), mas não pode ser convertida em NF-e depois.',
  'Para faturar um órgão, emita a NF-e (modelo 55) no ato de cada venda, no CNPJ do órgão, com o CFOP de venda de cada item (ex.: 5.656 para combustível).',
  'Registre nos Dados Adicionais a ordem de fornecimento, o empenho e quem retirou; no combustível, também placa e hodômetro.',
  'No fechamento do período, emita uma fatura de cobrança por órgão relacionando as chaves de acesso das NF-es. A fatura não substitui nem referencia documento fiscal anterior.',
]

export const brl = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const litrosFmt = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' L'
