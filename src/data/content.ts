// Conteúdo central da apresentação. Edite aqui os dados institucionais da consultoria.

export const VIGENCIA = new Date('2026-12-14T00:00:00-03:00')
export const VIGENCIA_LABEL = '14/12/2026'

export const CONSULTOR_PADRAO = 'Alisson Moraes'

export const DATABIT = {
  nome: 'DataBIT Sistemas',
  url: 'https://databitsistemas.com.br',
  dominio: 'databitsistemas.com.br',
  area: 'Consultoria em Automação Comercial & Gestão Fiscal',
}

export const CONSULTORIA = {
  nome: DATABIT.nome,
  slogan: 'Soluções digitais de gestão e automação fiscal',
  contato: 'alissonmoraesdev@gmail.com · (79) 98156-6286',
}

// Daqui para baixo, empresas, órgãos, CNPJs e vendas são fictícios e servem de exemplo.
export const EMITENTE = {
  razao: 'Comercial Litoral Distribuidora Ltda',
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

export type Item = { nome: string; qtd: number; un: 'un' | 'm' | 'L' | 'kit' | 'cx'; preco: number; cfop: string }

export type Venda = {
  id: string
  rotulo: string
  resumo: string
  /** Secretaria, filial, obra ou setor que recebe a cobrança */
  unidade: string
  /** Número da requisição (órgão) ou do pedido (empresa) */
  ref: string
  cnpj: string
  centroCusto: string
  recebedor: string
  /** Dados do caso que vão na nota além do pedido */
  detalhes: [string, string][]
  itens: Item[]
  cor: 'rose' | 'amber' | 'sky'
}

export type Perfil = {
  id: 'publico' | 'construcao' | 'distribuidora' | 'autopecas'
  rotulo: string
  exemplo: string
  cliente: string
  documento: 'Requisição' | 'Pedido'
  vendas: Venda[]
}

// CFOPs de exemplo: o código correto depende do produto e da tributação (confirmar com o contador).
const item = (nome: string, qtd: number, un: Item['un'], preco: number, cfop = '5.102'): Item => ({ nome, qtd, un, preco, cfop })

export const PERFIS: Perfil[] = [
  {
    id: 'publico',
    rotulo: 'Órgãos públicos',
    exemplo: 'Saúde, Educação e Obras: mesmo CNPJ, empenhos separados',
    cliente: PREFEITURA.nome,
    documento: 'Requisição',
    vendas: [
      {
        id: 'saude', rotulo: 'Sec. de Saúde', resumo: 'Insumos e manutenção', unidade: 'Secretaria Municipal de Saúde',
        ref: 'Req. #401', cnpj: PREFEITURA.cnpj, centroCusto: 'CC 02.01 · Saúde', recebedor: 'José Carlos Ferreira',
        detalhes: [['Empenho', '2026NE000871']], cor: 'rose',
        itens: [item('Kit de insumos hospitalares', 8, 'kit', 146.5), item('Material de manutenção predial', 1, 'kit', 389)],
      },
      {
        id: 'educacao', rotulo: 'Sec. de Educação', resumo: 'Escolar e limpeza', unidade: 'Secretaria Municipal de Educação',
        ref: 'Req. #402', cnpj: PREFEITURA.cnpj, centroCusto: 'CC 03.04 · Educação', recebedor: 'Maria das Graças Lima',
        detalhes: [['Empenho', '2026NE000874']], cor: 'amber',
        itens: [item('Kit de material escolar', 40, 'kit', 23.9), item('Material de limpeza', 12, 'cx', 58)],
      },
      {
        id: 'obras', rotulo: 'Sec. de Obras', resumo: 'Peças e ferramentas', unidade: 'Secretaria de Obras e Infraestrutura',
        ref: 'Req. #403', cnpj: PREFEITURA.cnpj, centroCusto: 'CC 05.02 · Obras', recebedor: 'Antônio Marcos Souza',
        detalhes: [['Empenho', '2026NE000880']], cor: 'sky',
        itens: [item('Jogo de ferramentas', 3, 'un', 214.9), item('Peças de reposição e insumos', 1, 'kit', 642.3)],
      },
    ],
  },
  {
    id: 'construcao',
    rotulo: 'Construção e materiais',
    exemplo: 'Construtora com obras e manutenção',
    cliente: 'Construtora Alfa Ltda',
    documento: 'Pedido',
    vendas: [
      {
        id: 'obra-centro', rotulo: 'Obra Centro', resumo: 'Cimento e aço', unidade: 'Obra Centro',
        ref: 'Ped. #811', cnpj: '23.456.789/0001-10', centroCusto: 'CC 11 · Obra Centro', recebedor: 'Rafael Siqueira',
        detalhes: [['Entrega', 'Expedição para a obra']], cor: 'sky',
        itens: [item('Cimento 50 kg', 60, 'un', 34.9, '5.405'), item('Vergalhão 10 mm', 40, 'un', 47.5)],
      },
      {
        id: 'obra-sul', rotulo: 'Obra Zona Sul', resumo: 'Elétrica e hidráulica', unidade: 'Obra Zona Sul',
        ref: 'Ped. #812', cnpj: '23.456.789/0001-10', centroCusto: 'CC 12 · Zona Sul', recebedor: 'Patrícia Nunes',
        detalhes: [['Entrega', 'Expedição para a obra']], cor: 'amber',
        itens: [item('Cabo flexível 2,5 mm²', 300, 'm', 2.35, '5.405'), item('Tubo soldável 25 mm', 40, 'un', 19.9)],
      },
      {
        id: 'manutencao', rotulo: 'Manutenção', resumo: 'Ferramentas e reparos', unidade: 'Setor de Manutenção',
        ref: 'Ped. #813', cnpj: '23.456.789/0001-10', centroCusto: 'CC 20 · Manutenção', recebedor: 'Marcos Alves',
        detalhes: [['Entrega', 'Retirada no balcão']], cor: 'rose',
        itens: [item('Jogo de ferramentas', 2, 'un', 214.9)],
      },
    ],
  },
  {
    id: 'distribuidora',
    rotulo: 'Distribuidora e atacado',
    exemplo: 'Rede de mercados: matriz, filial e CD, cada um com seu CNPJ',
    cliente: 'Rede Bom Preço Mercados Ltda',
    documento: 'Pedido',
    vendas: [
      {
        id: 'matriz', rotulo: 'Loja 01 Matriz', resumo: 'Mercearia', unidade: 'Loja 01 · Matriz',
        ref: 'Ped. #910', cnpj: '34.567.890/0001-21', centroCusto: 'CC 01 · Matriz', recebedor: 'Juliana Prado',
        detalhes: [['Entrega', 'Rota de entrega 03']], cor: 'amber',
        itens: [item('Arroz 5 kg (fardo)', 40, 'un', 132), item('Óleo de soja (caixa)', 25, 'cx', 128.4)],
      },
      {
        id: 'filial', rotulo: 'Loja 02 Filial', resumo: 'Bebidas', unidade: 'Loja 02 · Filial',
        ref: 'Ped. #911', cnpj: '34.567.890/0002-02', centroCusto: 'CC 02 · Filial', recebedor: 'Diego Ramos',
        detalhes: [['Entrega', 'Rota de entrega 07']], cor: 'sky',
        itens: [item('Água mineral (fardo)', 80, 'un', 11.9, '5.405'), item('Refrigerante 2 L (fardo)', 50, 'un', 42.6, '5.405')],
      },
      {
        id: 'cd', rotulo: 'Centro de distribuição', resumo: 'Limpeza', unidade: 'Centro de Distribuição',
        ref: 'Ped. #912', cnpj: '34.567.890/0003-93', centroCusto: 'CC 03 · CD', recebedor: 'Sônia Lima',
        detalhes: [['Entrega', 'Retirada na expedição']], cor: 'rose',
        itens: [item('Material de limpeza', 60, 'cx', 58)],
      },
    ],
  },
  {
    id: 'autopecas',
    rotulo: 'Autopeças, serviços e frota',
    exemplo: 'Transportadora com veículos, frota pesada e oficina',
    cliente: 'Transportadora Rota Segura Ltda',
    documento: 'Pedido',
    vendas: [
      {
        id: 'veiculo', rotulo: 'Veículo ABC-1234', resumo: 'Óleo e filtro', unidade: 'Veículo ABC-1234',
        ref: 'Ped. #610', cnpj: '45.678.901/0001-32', centroCusto: 'CC 31 · Veículo leve', recebedor: 'Carlos Mendes',
        detalhes: [['Veículo', 'ABC-1234']], cor: 'rose',
        itens: [item('Filtro de óleo', 1, 'un', 52, '5.405'), item('Lubrificante 15W40', 6, 'L', 38.9, '5.656')],
      },
      {
        id: 'pesada', rotulo: 'Frota pesada', resumo: 'Freios e pneus', unidade: 'Frota Pesada',
        ref: 'Ped. #611', cnpj: '45.678.901/0001-32', centroCusto: 'CC 32 · Frota pesada', recebedor: 'Anderson Luz',
        detalhes: [['Veículo', 'DEF-4567']], cor: 'sky',
        itens: [item('Jogo de lonas de freio', 4, 'kit', 286, '5.405')],
      },
      {
        id: 'oficina', rotulo: 'Oficina', resumo: 'Consumíveis', unidade: 'Oficina própria',
        ref: 'Ped. #612', cnpj: '45.678.901/0001-32', centroCusto: 'CC 33 · Oficina', recebedor: 'Bruna Rocha',
        detalhes: [['Entrega', 'Retirada no balcão']], cor: 'amber',
        itens: [item('Graxa e estopa', 6, 'cx', 74.5)],
      },
    ],
  },
]

export const totalVenda = (v: Venda) => Math.round(v.itens.reduce((s, i) => s + i.qtd * i.preco, 0) * 100) / 100

export const qtdFmt = (i: Item) => (i.un === 'L' ? litrosFmt(i.qtd) : `${i.qtd} ${i.un}`)

export type ChecklistItem = {
  id: string
  titulo: string
  descricao: string
  responsavel: string
}

export const CHECKLIST: ChecklistItem[] = [
  {
    id: 'aviso-orgaos',
    titulo: 'Aviso formal a cada cliente faturado',
    descricao:
      'Informar empresas e órgãos que compram a prazo, por ofício e e-mail, que cada venda passa a sair em NF-e modelo 55 e que a cobrança será separada por centro de custo.',
    responsavel: 'Diretoria / Comercial',
  },
  {
    id: 'cadastro-orgaos',
    titulo: 'Cadastro fiscal e centros de custo',
    descricao:
      'Revisar CNPJ ativo, Indicador de IE (1, 2 ou 9), endereço completo e e-mail do XML/DANFE. Filial, secretaria ou fundo com CNPJ próprio é cadastrado em separado.',
    responsavel: 'Financeiro / Cadastro',
  },
  {
    id: 'ordens',
    titulo: 'Pedidos e requisições definidos',
    descricao:
      'Combinar com cada cliente quem autoriza e quem recebe, itens, limite de crédito ou saldo de empenho e a numeração do pedido ou requisição.',
    responsavel: 'Comercial / Compras do cliente',
  },
  {
    id: 'pdv',
    titulo: 'ERP e PDV emitindo NF-e na saída',
    descricao:
      'Configurar balcão, vendas externas e expedição para emitir NF-e modelo 55 ao cliente faturado, exigir pedido válido e recebedor autorizado e não gerar NF-e que referencie NFC-e.',
    responsavel: 'TI / DataBIT Sistemas',
  },
  {
    id: 'rotina',
    titulo: 'Rotina de conferência e fatura',
    descricao:
      'Treinar a equipe e fixar o calendário: conferir pedidos contra NF-es, emitir a fatura por cliente e centro de custo com as chaves de acesso e acompanhar o pagamento.',
    responsavel: 'Gerência / Financeiro',
  },
]

export const ORIENTACOES = [
  'A partir de 14/12/2026, é vedada a NF-e de saída que referencie NFC-e, salvo NF-e complementar (Ajuste SINIEF 32/2025, prazo do Ajuste SINIEF 29/2026).',
  'A NFC-e com CNPJ continua permitida para consumidor final (o Ajuste SINIEF 11/2025 foi revogado), mas não pode ser convertida em NF-e depois.',
  'Para faturar um cliente PJ ou órgão público, emita a NF-e (modelo 55) na saída de cada venda, no CNPJ do destinatário, com o CFOP de cada item.',
  'Registre nos Dados Adicionais o pedido ou requisição, o centro de custo, quem recebeu e, se houver, o empenho.',
  'No fechamento do período, emita uma fatura de cobrança por cliente e centro de custo relacionando as chaves de acesso das NF-es. A fatura não substitui nem referencia documento fiscal anterior.',
]

export const brl = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const litrosFmt = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' L'
