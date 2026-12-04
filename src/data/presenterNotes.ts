/**
 * Roteiro do Modo Consultor, uma entrada por etapa (mesmo id de SLIDES).
 * Atenção: o painel é apenas oculto; este texto vai no pacote público do site.
 */
export type NotaEtapa = {
  minutos: number
  falar: string
  valor: string
  objecao: { pergunta: string; resposta: string }
}

export const NOTAS: Record<string, NotaEtapa> = {
  hero: {
    minutos: 2,
    falar:
      'A partir de 14/12/2026, a NF-e de saída não pode mais referenciar NFC-e, salvo NF-e complementar. A NFC-e no CNPJ continua existindo, mas não vira NF-e depois.',
    valor: 'Ajustar antes evita descobrir o problema só no primeiro fechamento. Estamos nos antecipando.',
    objecao: {
      pergunta: 'Meu contador ainda não me avisou.',
      resposta:
        'A regra está nos Ajustes SINIEF 32/2025 e 29/2026; vamos validar juntos com a contabilidade. A mudança aparece primeiro no caixa e na pista, por isso trazemos a operação agora.',
    },
  },
  comparativo: {
    minutos: 3,
    falar:
      'Antes: um cupom a cada venda no CNPJ e, no fim do mês, uma NF-e CFOP 5.929 citando os cupons. Agora: NF-e modelo 55 em cada venda e uma fatura de cobrança por órgão.',
    valor: 'Sai a nota de fechamento que referencia cupons, e a conferência passa a acontecer ao longo do mês.',
    objecao: {
      pergunta: 'Posso tirar cupom no CPF do motorista e depois a NF-e para a Prefeitura?',
      resposta:
        'Não recomendamos: seriam dois documentos para a mesma venda, e o cupom sairia em nome de quem não é o comprador. Há risco de problema fiscal e de recusa na prestação de contas.',
    },
  },
  simulador: {
    minutos: 4,
    falar:
      'Clique nas vendas. A Prefeitura pode ter um só CNPJ e querer a separação por secretaria: a ordem é conferida, a NF-e sai na hora e o valor soma na conta daquele órgão. No combustível, a placa fica registrada na nota.',
    valor: 'O fiscal do contrato confere cada ordem com a sua NF-e e com o empenho.',
    objecao: {
      pergunta: 'Então a fatura também é uma nota? O motorista leva o quê?',
      resposta:
        'O motorista leva o DANFE da própria NF-e. A fatura não é documento fiscal: ela cobra e relaciona as chaves de acesso das NF-es do período.',
    },
  },
  fluxo: {
    minutos: 3,
    falar:
      'São três passos: o órgão autoriza com a ordem de fornecimento; o caixa confere e emite a NF-e 55 no ato; o financeiro concilia e emite uma fatura por órgão.',
    valor: 'O operador segue o que o sistema pede, e o fechamento não precisa montar nota nova.',
    objecao: {
      pergunta: 'Isso vai deixar o atendimento na bomba mais lento?',
      resposta:
        'Depende do PDV, do cadastro e da conexão, porque a NF-e também precisa de autorização da SEFAZ. Vamos medir em um teste antes da vigência.',
    },
  },
  excecao: {
    minutos: 3,
    falar:
      'Há mais de um jeito de o órgão controlar as ordens; vamos escolher o que combina com a rotina dele. Em todos, o cadastro precisa estar certo, inclusive o Indicador de IE.',
    valor: 'Cadastro saneado reduz rejeição da SEFAZ e fila no caixa.',
    objecao: {
      pergunta: 'Meu operador sabe emitir NF-e 55?',
      resposta:
        'Com o cadastro pronto e o PDV parametrizado, ele escolhe o órgão, confere a ordem e emite. O treinamento faz parte do plano.',
    },
  },
  checklist: {
    minutos: 4,
    falar: 'A implantação está dividida em cinco passos. Vamos marcar o que já está pronto e combinar o restante com a equipe.',
    valor: 'Marque o checklist na hora e gere o PDF para alinhar financeiro e contabilidade.',
    objecao: {
      pergunta: 'Quanto tempo leva para implantar?',
      resposta:
        'Depende do sistema e da situação dos cadastros; fechamos o prazo depois do diagnóstico. O que mais pesa costuma ser alinhar cadastros e treinar a equipe.',
    },
  },
}
