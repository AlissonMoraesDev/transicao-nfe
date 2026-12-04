// Conteúdo central da apresentação. Edite aqui os dados institucionais da consultoria.

export const VIGENCIA = new Date('2026-12-14T00:00:00-03:00')
export const VIGENCIA_LABEL = '14/12/2026'

export const CONSULTORIA = {
  nome: 'Vértice Gestão Fiscal & Sistemas',
  slogan: 'Consultoria em automação comercial para postos e varejo',
  contato: 'contato@verticefiscal.com.br · (82) 3214-5870',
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

export type Veiculo = {
  id: string
  rotulo: string
  placa: string
  secretaria: string
  centroCusto: string
  motorista: string
  produto: string
  litros: number
  preco: number
  km: number
  cor: 'rose' | 'amber' | 'sky'
}

export const VEICULOS: Veiculo[] = [
  {
    id: 'amb',
    rotulo: 'Ambulância',
    placa: 'ABC-1234',
    secretaria: 'Secretaria Municipal de Saúde',
    centroCusto: 'CC 02.01 · Saúde',
    motorista: 'José Carlos Ferreira',
    produto: 'Gasolina Comum',
    litros: 42.5,
    preco: 6.29,
    km: 84_215,
    cor: 'rose',
  },
  {
    id: 'oni',
    rotulo: 'Ônibus Escolar',
    placa: 'XYZ-9876',
    secretaria: 'Secretaria Municipal de Educação',
    centroCusto: 'CC 03.04 · Educação',
    motorista: 'Maria das Graças Lima',
    produto: 'Diesel S10',
    litros: 118.0,
    preco: 6.09,
    km: 152_904,
    cor: 'amber',
  },
  {
    id: 'cam',
    rotulo: 'Caminhão Obras',
    placa: 'DEF-4567',
    secretaria: 'Secretaria de Obras e Infraestrutura',
    centroCusto: 'CC 05.02 · Obras',
    motorista: 'Antônio Marcos Souza',
    produto: 'Diesel S10',
    litros: 176.4,
    preco: 6.09,
    km: 231_078,
    cor: 'sky',
  },
]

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
      'Informar prefeitura, secretarias e clientes PJ, por ofício e e-mail, que cada abastecimento passa a sair em NF-e modelo 55 e que o faturamento será separado por órgão.',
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
    titulo: 'Ordens de abastecimento definidas',
    descricao:
      'Combinar com cada órgão quem autoriza, quais veículos e motoristas, combustível, limite por período e número do empenho.',
    responsavel: 'Gestor de frota do órgão',
  },
  {
    id: 'pdv',
    titulo: 'PDV emitindo NF-e no ato',
    descricao:
      'Configurar o PDV para emitir NF-e modelo 55 nas vendas a órgãos, exigir ordem válida e placa autorizada, e não gerar NF-e que referencie NFC-e.',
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
  'Para faturar um órgão, emita a NF-e (modelo 55) no ato de cada abastecimento, no CNPJ do órgão, com CFOP de venda (ex.: 5.656 para combustíveis).',
  'Registre nos Dados Adicionais o número da ordem de abastecimento, placa, hodômetro e empenho.',
  'No fechamento do período, emita uma fatura de cobrança por órgão relacionando as chaves de acesso das NF-es. A fatura não substitui nem referencia documento fiscal anterior.',
]

export const brl = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const litrosFmt = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' L'
