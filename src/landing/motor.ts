import { INTERESSES } from './contato'

/**
 * Pré-diagnóstico por palavras-chave, feito no navegador.
 * `analisar` é assíncrona de propósito: dá para trocar o corpo por uma API sem mexer na tela.
 */
export type Plano = {
  solucoes: { nome: string; motivo: string }[]
  fases: { nome: string; itens: string[] }[]
  stack: string[]
  semCorrespondencia: boolean
}

type Regra = { termos: RegExp; stack: string[]; diagnostico: string; implantacao: string; suporte: string }

/** Na mesma ordem de INTERESSES. Os termos são comparados sem acentos, a partir do início da palavra. */
const REGRAS: Regra[] = [
  { termos: /\b(sistemas? (web|sob medida|proprio|de )|criar (um )?sistema|novo sistema|plataforma|erp\b|saas|software|portal|site\b|planilhas?|painel|gestao)/, stack: ['React', 'Next.js', 'Node.js', 'TypeScript', 'PHP / Laravel', 'PostgreSQL'], diagnostico: 'Mapear regras de negócio, usuários e processos atuais', implantacao: 'Construir o sistema em entregas que possam ser testadas', suporte: 'Validar com a equipe e corrigir falhas' },
  { termos: /\b(aplicativos?|apps?\b|mobile|pwa|android|ios\b|iphone|vendas externas|equipe de campo)/, stack: ['React Native', 'PWA', 'Node.js'], diagnostico: 'Definir quem usa o aplicativo e em quais aparelhos', implantacao: 'Desenvolver o aplicativo ligado à mesma base de dados', suporte: 'Testar nos aparelhos da equipe' },
  { termos: /\b(integra\w*|apis?\b|webhooks?|sincroniz\w*|conectar (o |os )?sistemas?|crm|gateway|pagamentos?)/, stack: ['REST APIs', 'Webhooks', 'Node.js'], diagnostico: 'Levantar quais sistemas conversam e que dados trafegam', implantacao: 'Criar as integrações com registro de erros', suporte: 'Conferir os dados nos dois lados' },
  { termos: /\b(redes?\b|wi-?fi|internet|cabeamento|cabos?\b|rack|vlans?|switch\w*|firewall|servidor\w*|infraestrutura|link\b|roteador\w*)/, stack: ['Switches gerenciáveis', 'VLANs', 'Load balance', 'Servidores Linux / Windows'], diagnostico: 'Vistoriar cabeamento, cobertura de Wi-Fi e equipamentos', implantacao: 'Organizar rede, segmentos e links', suporte: 'Testar cobertura e troca de link' },
  { termos: /\b(consultoria|diagnostico|auditoria|nao sei|planejamento|lgpd|backup|continuidade|seguranca de dados|arquitetura)/, stack: ['Arquitetura de soluções', 'Segurança de dados'], diagnostico: 'Entender a operação, os riscos e as prioridades', implantacao: 'Definir a arquitetura e a ordem de execução', suporte: 'Revisar o plano conforme o uso' },
  { termos: /\b(pdv|frente de caixa|caixa\b|balcao|maquininha|smart pos|impressoras?|posto de combustive\w*|bombas?\b|automacao comercial|automatizar (a |minha )?loja|automacao(?! residencial))/, stack: ['PDV', 'Terminais POS', 'Periféricos'], diagnostico: 'Acompanhar o fluxo de venda e listar equipamentos', implantacao: 'Integrar ponto de venda e periféricos', suporte: 'Treinar a equipe e acompanhar a operação' },
  { termos: /\b(residen\w*|casa\b|apartamento|smart ?home|iluminacao|lampadas?|climatizacao|ar[- ]condicionado|alexa|cortinas?)/, stack: ['Smart Home / IoT', 'Wi-Fi mesh'], diagnostico: 'Levantar ambientes, pontos elétricos e cobertura de Wi-Fi', implantacao: 'Instalar os dispositivos e configurar as cenas', suporte: 'Ajustar cenas com os moradores' },
  { termos: /\b(cameras?|cftv|alarmes?|biometri\w*|reconhecimento facial|controle de acesso|portao|portoes|portaria|fechaduras?|vigilancia|monitor\w*|seguranca(?! de dados))/, stack: ['CFTV IP', 'Controle de acesso', 'Biometria'], diagnostico: 'Definir pontos de câmera e de acesso', implantacao: 'Instalar câmeras e controle de acesso', suporte: 'Testar imagens e acesso pelo celular' },
]

const semAcento = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const unicos = (v: string[]) => [...new Set(v)]

export async function analisar(texto: string): Promise<Plano> {
  const original = texto.normalize('NFC')
  const base = semAcento(original)
  const residencial = REGRAS[6].termos.test(base)

  const achados = REGRAS.flatMap((regra, i) => {
    const m = regra.termos.exec(base)
    // "automação" solta numa casa é residencial, não comercial
    if (!m || (i === 5 && residencial && m[0] === 'automacao')) return []
    return [{ regra, nome: INTERESSES[i], motivo: original.slice(m.index, m.index + m[0].length).trim() }]
  })
  const semCorrespondencia = achados.length === 0
  const usados = semCorrespondencia ? [{ regra: REGRAS[4], nome: INTERESSES[4], motivo: '' }] : achados
  const fase = (campo: 'diagnostico' | 'implantacao' | 'suporte') => usados.map((a) => a.regra[campo])

  return {
    semCorrespondencia,
    solucoes: usados.map(({ nome, motivo }) => ({ nome, motivo })),
    fases: [
      { nome: 'Diagnóstico', itens: fase('diagnostico') },
      { nome: 'Arquitetura & Implantação', itens: fase('implantacao') },
      { nome: 'Testes & Suporte', itens: fase('suporte') },
    ],
    stack: unicos(usados.flatMap((a) => a.regra.stack)),
  }
}

export const emTexto = (relato: string, p: Plano) =>
  [
    'Olá! Usei o Arquiteto de Soluções no site da DataBIT Sistemas e quero validar este plano.',
    '',
    `Meu relato: ${relato.trim()}`,
    '',
    'Soluções sugeridas:',
    ...p.solucoes.map((s) => `• ${s.nome}`),
    '',
    'Roteiro:',
    ...p.fases.map((f, i) => `${i + 1}. ${f.nome}: ${f.itens.join('; ')}`),
    '',
    `Tecnologias: ${p.stack.join(', ')}`,
  ].join('\n')
