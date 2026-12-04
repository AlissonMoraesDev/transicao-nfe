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
      'Aqui é a DataBIT Sistemas. A partir de 14/12/2026, a NF-e de saída não pode mais referenciar NFC-e, salvo a complementar. Isso afeta loja, distribuidora, material de construção, oficina, serviços, posto e quem fornece a órgão público.',
    valor: 'Ajustar antes evita descobrir o problema no primeiro fechamento. A DataBIT entra como parceira de tecnologia na transição.',
    objecao: {
      pergunta: 'Meu contador ainda não me avisou.',
      resposta:
        'A regra está nos Ajustes SINIEF 32/2025 e 29/2026; vamos validar juntos com a contabilidade. A mudança aparece primeiro no balcão e na expedição.',
    },
  },
  comparativo: {
    minutos: 3,
    falar:
      'Antes: um cupom a cada compra no CNPJ e, no fim do mês, uma NF-e CFOP 5.929 citando os cupons. Agora: pedido ou requisição como controle interno, NF-e modelo 55 em cada saída e uma fatura consolidada.',
    valor: 'Sai a nota de fechamento sobre cupons, e o financeiro deixa de juntar papel para conferir.',
    objecao: {
      pergunta: 'Não posso entregar só com um romaneio e tirar uma nota única no fim do mês?',
      resposta:
        'Como regra, a mercadoria precisa sair com documento fiscal. Exceções dependem de previsão ou regime específico, que a contabilidade precisa confirmar. O que consolidamos é a cobrança.',
    },
  },
  simulador: {
    minutos: 4,
    falar:
      'Escolha o perfil que parece com o cliente: órgão público ou empresa privada. Registre um lançamento: o pedido é conferido, vira NF-e na saída e soma no centro de custo certo.',
    valor: 'Gestor, comprador e financeiro enxergam quem comprou, o que recebeu e em qual unidade cobrar.',
    objecao: {
      pergunta: 'E se cada filial tiver um CNPJ?',
      resposta:
        'A nota sai no CNPJ do estabelecimento que compra. O cadastro separa por CNPJ e, dentro dele, por centro de custo.',
    },
  },
  fluxo: {
    minutos: 3,
    falar:
      'São três passos: a operação identifica o cliente e emite a NF-e na saída; a retaguarda confere por CNPJ e centro de custo; o faturamento fecha uma fatura consolidada.',
    valor: 'Divergência aparece durante o período, e não no dia do fechamento.',
    objecao: {
      pergunta: 'Isso vai deixar meu balcão mais lento?',
      resposta:
        'Depende do sistema, do cadastro e da conexão, porque a NF-e precisa de autorização da SEFAZ. Vamos medir em um teste antes da vigência.',
    },
  },
  excecao: {
    minutos: 3,
    falar:
      'Na venda avulsa em que a empresa exige nota na hora, o caminho é direto a NF-e modelo 55, sem NFC-e antes. Para não travar, validamos CNPJ, Indicador de IE e e-mail.',
    valor: 'Cadastro saneado reduz rejeição da SEFAZ e fila no balcão.',
    objecao: {
      pergunta: 'Meu operador sabe emitir NF-e 55?',
      resposta:
        'Com o cadastro pronto e o sistema parametrizado, o fluxo fica guiado. O treinamento faz parte do plano com a DataBIT.',
    },
  },
  encerramento: {
    minutos: 3,
    falar:
      'Este é o ponto principal: cinco compras, cada uma já com sua NF-e, viram uma única fatura por centro de custo. Clique em simular o encerramento.',
    valor: 'O financeiro do cliente recebe uma cobrança, com total, notas e setor, e confere sem juntar papel.',
    objecao: {
      pergunta: 'Eu queria uma nota única no fim do mês, não uma fatura.',
      resposta:
        'Como regra, a mercadoria sai com documento fiscal; nota consolidada depende de previsão ou regime específico, a confirmar com a contabilidade. O que consolidamos é a cobrança.',
    },
  },
  checklist: {
    minutos: 4,
    falar:
      'A implantação está dividida em cinco passos. Vamos marcar o que já está pronto e combinar o restante com a sua equipe e a DataBIT.',
    valor: 'O relatório gerado na hora alinha gestor, financeiro e contabilidade.',
    objecao: {
      pergunta: 'Quanto tempo leva para implantar?',
      resposta:
        'Depende do sistema e da situação dos cadastros; a DataBIT fecha o prazo depois do diagnóstico.',
    },
  },
}
