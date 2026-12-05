/** Regras puras das ferramentas, sem tela: podem ser testadas isoladamente. */

export const digitos = (v: string) => v.replace(/\D/g, '')

/** Aceita "1.234,56", "1234.56" e "R$ 10". Vazio ou inválido vira NaN. */
export function numero(v: string) {
  const t = v.replace(/[^\d.,-]/g, '')
  if (!t) return NaN
  return Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t)
}

export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const dec = (v: number, casas = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas })

/* ---------- Documentos ---------- */
const resto11 = (valores: number[], pesos: number[]) => {
  const r = valores.reduce((s, v, i) => s + v * pesos[i], 0) % 11
  return r < 2 ? 0 : 11 - r
}
const PESOS_CPF = (n: number) => Array.from({ length: n }, (_, i) => n + 1 - i)
const PESOS_CNPJ = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

export function dvCPF(base: string) {
  const v = [...base].map(Number)
  v.push(resto11(v, PESOS_CPF(9)))
  v.push(resto11(v, PESOS_CPF(10)))
  return v.slice(9).join('')
}
export function cpfValido(v: string) {
  const d = digitos(v)
  return d.length === 11 && !/^(\d)\1+$/.test(d) && dvCPF(d.slice(0, 9)) === d.slice(9)
}
/** Vale para o CNPJ numérico e o alfanumérico: cada caractere pesa o código ASCII menos 48. */
export function dvCNPJ(base: string) {
  const v = [...base.toUpperCase()].map((c) => c.charCodeAt(0) - 48)
  v.push(resto11(v, PESOS_CNPJ.slice(1)))
  v.push(resto11(v, PESOS_CNPJ))
  return v.slice(12).join('')
}
export const limpoCNPJ = (v: string) => v.toUpperCase().replace(/[^0-9A-Z]/g, '')
export function cnpjValido(v: string) {
  const d = limpoCNPJ(v)
  return /^[0-9A-Z]{12}\d{2}$/.test(d) && !/^(.)\1+$/.test(d) && dvCNPJ(d.slice(0, 12)) === d.slice(12)
}
export const formatoCPF = (d: string) => d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
export const formatoCNPJ = (d: string) => d.replace(/^(.{2})(.{3})(.{3})(.{4})(\d{2})$/, '$1.$2.$3/$4-$5')

/* ---------- Aleatoriedade ---------- */
/** Inteiro em [0, n) sem viés: descarta os valores da sobra. */
export function sortear(n: number) {
  const limite = Math.floor(0x100000000 / n) * n
  const b = new Uint32Array(1)
  do crypto.getRandomValues(b)
  while (b[0] >= limite)
  return b[0] % n
}
export const escolher = (alfabeto: string, n: number) => Array.from({ length: n }, () => alfabeto[sortear(alfabeto.length)]).join('')

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const NUMEROS = '0123456789'
export function gerarCPF() {
  const base = escolher(NUMEROS, 9)
  return formatoCPF(base + dvCPF(base))
}
export function gerarCNPJ(alfanumerico: boolean) {
  const base = escolher(alfanumerico ? NUMEROS + LETRAS : NUMEROS, 8) + '0001'
  return formatoCNPJ(base + dvCNPJ(base))
}
export const gerarPlaca = () => escolher(LETRAS, 3) + escolher(NUMEROS, 1) + escolher(LETRAS, 1) + escolher(NUMEROS, 2)

/* ---------- PIX estático (BR Code, padrão EMV) ---------- */
export function crc16(texto: string) {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}
export const semAcento = (v: string) => v.normalize('NFD').replace(/[^\x20-\x7e]/g, '')
const campo = (id: string, valor: string) => id + String(valor.length).padStart(2, '0') + valor

export type TipoChave = 'cpf' | 'cnpj' | 'email' | 'telefone' | 'aleatoria'
/** Devolve a chave no formato do DICT, ou null se não for válida para o tipo. */
export function chavePix(tipo: TipoChave, v: string) {
  const t = v.trim()
  if (tipo === 'cpf') return cpfValido(t) ? digitos(t) : null
  if (tipo === 'cnpj') return cnpjValido(t) ? limpoCNPJ(t) : null
  if (tipo === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) && t.length <= 77 ? t.toLowerCase() : null
  if (tipo === 'telefone') {
    let d = digitos(t)
    if (d.length > 11 && d.startsWith('55')) d = d.slice(2)
    return /^[1-9]{2}9\d{8}$/.test(d) ? `+55${d}` : null
  }
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(t) ? t.toLowerCase() : null
}
export function brCode(o: { chave: string; nome: string; cidade: string; valor?: number; txid?: string; descricao?: string }) {
  const base = campo('00', 'br.gov.bcb.pix') + campo('01', o.chave)
  // o conjunto da conta não passa de 99 caracteres: a descrição cede espaço
  const sobra = 99 - base.length - 4
  const descricao = semAcento(o.descricao ?? '').trim().slice(0, Math.max(0, sobra))
  const corpo =
    campo('00', '01') +
    campo('26', base + (descricao ? campo('02', descricao) : '')) +
    campo('52', '0000') +
    campo('53', '986') +
    (o.valor ? campo('54', o.valor.toFixed(2)) : '') +
    campo('58', 'BR') +
    campo('59', semAcento(o.nome).trim().slice(0, 25)) +
    campo('60', semAcento(o.cidade).trim().slice(0, 15)) +
    campo('62', campo('05', (o.txid ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 25) || '***')) +
    '6304'
  return corpo + crc16(corpo)
}

/* ---------- Código de barras ---------- */
export function ean13(v: string) {
  const d = v.trim()
  if (!/^\d{12,13}$/.test(d)) return null
  const soma = [...d.slice(0, 12)].reduce((s, c, i) => s + Number(c) * (i % 2 ? 3 : 1), 0)
  const completo = d.slice(0, 12) + ((10 - (soma % 10)) % 10)
  return d.length === 13 && d !== completo ? null : completo
}

/* ---------- Preço ---------- */
export function precificar(o: { custo: number; taxas: number; margem: number; fixos: number }) {
  const total = o.taxas + o.margem
  if (!(o.custo > 0) || total >= 100) return null
  const preco = o.custo / (1 - total / 100)
  const lucro = preco - o.custo - (preco * o.taxas) / 100
  return {
    preco,
    lucro,
    markup: (preco / o.custo - 1) * 100,
    equilibrio: o.fixos > 0 && lucro > 0 ? Math.ceil(o.fixos / lucro - 1e-9) : null,
    // o que sobra quando a margem desejada é aplicada, por engano, como acréscimo sobre o custo
    margemSeMarkup: 100 - o.taxas - 100 / (1 + o.margem / 100),
  }
}

/* ---------- CFTV ---------- */
export const armazenamentoTB = (mbps: number, cameras: number, horas: number, dias: number) => (mbps * cameras * 3600 * horas * dias) / 8 / 1_000_000

/* ---------- Senhas ---------- */
export function tempo(segundos: number) {
  if (segundos < 1) return 'menos de um segundo'
  const faixas: [number, string, string][] = [[31_557_600, 'ano', 'anos'], [86_400, 'dia', 'dias'], [3_600, 'hora', 'horas'], [60, 'minuto', 'minutos'], [1, 'segundo', 'segundos']]
  const [s, um, muitos] = faixas.find(([s]) => segundos >= s)!
  const n = Math.floor(segundos / s)
  if (s === 31_557_600 && n >= 1e9) return 'bilhões de anos ou mais'
  return `${n.toLocaleString('pt-BR')} ${n === 1 ? um : muitos}`
}

/* ---------- Horas extras e adicional noturno ---------- */
export type Jornada = { salario: number; carga: number; h50: number; h100: number; noturnas: number; pct50: number; pct100: number; pctNoturno: number; reduzida: boolean }
export function horasExtras(o: Jornada) {
  if (!(o.salario > 0) || !(o.carga > 0)) return null
  const hora = o.salario / o.carga
  // hora noturna reduzida: cada 52min30s de relógio contam como uma hora
  const noturnasPagas = o.noturnas * (o.reduzida ? 60 / 52.5 : 1)
  const v50 = o.h50 * hora * (1 + o.pct50 / 100)
  const v100 = o.h100 * hora * (1 + o.pct100 / 100)
  const noturno = noturnasPagas * hora * (o.pctNoturno / 100)
  return { hora, hora50: hora * (1 + o.pct50 / 100), hora100: hora * (1 + o.pct100 / 100), noturnasPagas, v50, v100, noturno, total: o.salario + v50 + v100 + noturno }
}

/* ---------- Escala ---------- */
export const REGIMES = { '6x1': [6, 1], '5x2': [5, 2], '12x36': [1, 1] } as const
export type Regime = keyof typeof REGIMES
const DIA = 86_400_000
const emDias = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DIA)
/** true = trabalha; null = antes do início. `desloca` adianta o ciclo de quem começa em outro ponto. */
export function trabalha(regime: Regime, inicio: string, dia: string, desloca = 0) {
  const passados = emDias(dia) - emDias(inicio)
  if (!(passados >= 0)) return null
  const [sim, nao] = REGIMES[regime]
  return (passados + desloca) % (sim + nao) < sim
}

/* ---------- Sub-redes IPv4 ---------- */
export function ipParaNumero(ip: string) {
  const partes = ip.trim().split('.')
  if (partes.length !== 4 || !partes.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)) return null
  return partes.reduce((n, p) => n * 256 + Number(p), 0)
}
export const numeroParaIp = (n: number) => [24, 16, 8, 0].map((d) => (n >>> d) & 255).join('.')
export function subrede(ip: string, prefixo: number) {
  const n = ipParaNumero(ip)
  if (n === null || !Number.isInteger(prefixo) || prefixo < 8 || prefixo > 32) return null
  const total = 2 ** (32 - prefixo)
  const rede = Math.floor(n / total) * total
  const fim = rede + total - 1
  // /31 usa os dois endereços (enlace ponto a ponto, RFC 3021) e /32 é um único host
  const ponta = prefixo >= 31
  return {
    mascara: numeroParaIp(2 ** 32 - total),
    curinga: numeroParaIp(total - 1),
    rede: numeroParaIp(rede),
    broadcast: ponta ? null : numeroParaIp(fim),
    primeiro: numeroParaIp(ponta ? rede : rede + 1),
    ultimo: numeroParaIp(ponta ? fim : fim - 1),
    total,
    utilizaveis: ponta ? total : total - 2,
  }
}

/* ---------- Base64 e JWT ---------- */
export function paraBase64(texto: string) {
  let b = ''
  new TextEncoder().encode(texto).forEach((v) => (b += String.fromCharCode(v)))
  return btoa(b)
}
/** Aceita Base64 comum e o formato de URL, com ou sem preenchimento. Lança se não for texto UTF-8 válido. */
export function deBase64(v: string) {
  const t = v.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')
  const b = atob(t + '='.repeat((4 - (t.length % 4)) % 4))
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(b, (c) => c.charCodeAt(0)))
}
export function lerJWT(token: string) {
  const partes = token.trim().replace(/^Bearer\s+/i, '').split('.')
  if (partes.length !== 3) return null
  try {
    const [cabecalho, corpo] = partes.slice(0, 2).map((p) => JSON.parse(deBase64(p)) as Record<string, unknown>)
    if (!cabecalho || !corpo || typeof cabecalho !== 'object' || typeof corpo !== 'object') return null
    return { cabecalho, corpo, assinado: partes[2].length > 0 }
  } catch {
    return null
  }
}

/* ---------- Intervalos de páginas ---------- */
/** "1-3, 5" vira [0,1,2,4]. Devolve null se algo estiver fora do documento. */
export function paginas(texto: string, total: number) {
  const saida: number[] = []
  for (const parte of texto.split(',').map((p) => p.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(parte)
    if (!m) return null
    const a = Number(m[1])
    const b = m[2] ? Number(m[2]) : a
    if (a < 1 || b < a || b > total) return null
    for (let i = a; i <= b; i++) saida.push(i - 1)
  }
  return saida.length ? saida : null
}
