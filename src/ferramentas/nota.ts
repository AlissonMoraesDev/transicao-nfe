/** Leitura de XML de NF-e (modelo 55) e NFC-e (modelo 65) com o DOMParser do navegador. */
export type Parte = { nome: string; documento: string; endereco: string } | null
export type Nota = {
  modelo: string; numero: string; serie: string; emissao: string; natureza: string; chave: string; protocolo: string; homologacao: boolean
  emitente: Parte; destinatario: Parte
  itens: { codigo: string; descricao: string; cfop: string; quantidade: string; unidade: string; unitario: number; total: number }[]
  totais: [string, number][]
}

const um = (pai: Element | Document | undefined, nome: string) => pai?.getElementsByTagNameNS('*', nome)[0]
const texto = (pai: Element | undefined, nome: string) => um(pai, nome)?.textContent?.trim() ?? ''
const numero = (pai: Element | undefined, nome: string) => Number(texto(pai, nome)) || 0

function parte(e: Element | undefined, endereco: string): Parte {
  if (!e) return null
  const a = um(e, endereco)
  return {
    nome: texto(e, 'xNome'),
    documento: texto(e, 'CNPJ') || texto(e, 'CPF') || texto(e, 'idEstrangeiro'),
    endereco: [[texto(a, 'xLgr'), texto(a, 'nro')].filter(Boolean).join(', '), texto(a, 'xBairro'), [texto(a, 'xMun'), texto(a, 'UF')].filter(Boolean).join('/')].filter(Boolean).join(' · '),
  }
}

export function lerNota(xml: string): Nota {
  const d = new DOMParser().parseFromString(xml, 'application/xml')
  if (d.getElementsByTagName('parsererror').length) throw new Error('O arquivo não é um XML válido.')
  const inf = um(d, 'infNFe')
  if (!inf) throw new Error('Não encontrei os dados de uma NF-e ou NFC-e. XML de evento, de serviço (NFS-e) ou de CT-e não é lido aqui.')
  const ide = um(inf, 'ide')
  const total = um(inf, 'ICMSTot')
  const prot = um(d, 'infProt')
  const data = texto(ide, 'dhEmi') || texto(ide, 'dEmi')
  const [a, m, dia] = data.slice(0, 10).split('-')
  const modelo = texto(ide, 'mod')
  return {
    modelo: modelo === '65' ? 'NFC-e' : modelo === '55' ? 'NF-e' : `Modelo ${modelo}`,
    numero: texto(ide, 'nNF'),
    serie: texto(ide, 'serie'),
    emissao: dia ? `${dia}/${m}/${a}${data.length > 10 ? ` ${data.slice(11, 16)}` : ''}` : '',
    natureza: texto(ide, 'natOp'),
    chave: (inf.getAttribute('Id') ?? '').replace(/^NFe/, ''),
    protocolo: prot ? `Protocolo ${texto(prot, 'nProt') || '—'}: ${texto(prot, 'cStat')} ${texto(prot, 'xMotivo')}` : '',
    homologacao: texto(ide, 'tpAmb') === '2',
    emitente: parte(um(inf, 'emit'), 'enderEmit'),
    destinatario: parte(um(inf, 'dest'), 'enderDest'),
    itens: [...inf.getElementsByTagNameNS('*', 'det')].map((det) => {
      const p = um(det, 'prod')
      return { codigo: texto(p, 'cProd'), descricao: texto(p, 'xProd'), cfop: texto(p, 'CFOP'), quantidade: numero(p, 'qCom').toLocaleString('pt-BR', { maximumFractionDigits: 4 }), unidade: texto(p, 'uCom'), unitario: numero(p, 'vUnCom'), total: numero(p, 'vProd') }
    }),
    totais: ([['Produtos', 'vProd'], ['Desconto', 'vDesc'], ['Frete', 'vFrete'], ['Outras despesas', 'vOutro'], ['Total da nota', 'vNF']] as const)
      .map(([r, t]) => [r, numero(total, t)] as [string, number])
      .filter(([r, v]) => v !== 0 || r === 'Total da nota'),
  }
}
