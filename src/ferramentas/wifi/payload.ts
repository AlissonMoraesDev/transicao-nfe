export type Seguranca = 'WPA' | 'WEP' | 'nopass'
export type Rede = { ssid: string; senha: string; seguranca: Seguranca; oculta: boolean }

/** No formato WIFI: estes caracteres separam campos e precisam de barra invertida. */
const escapar = (v: string) => v.replace(/[\;,:"]/g, '\\$&')

export function payload({ ssid, senha, seguranca, oculta }: Rede) {
  const chave = seguranca === 'nopass' ? '' : `P:${escapar(senha)};`
  return `WIFI:T:${seguranca};S:${escapar(ssid)};${chave}${oculta ? 'H:true;' : ''};`
}

function erroSenha(senha: string, seguranca: Seguranca) {
  if (seguranca === 'nopass') return ''
  // WEP: chave de 5 ou 13 caracteres, ou 10 ou 26 dígitos hexadecimais
  if (seguranca === 'WEP') return /^(.{5}|.{13}|[0-9a-f]{10}|[0-9a-f]{26})$/i.test(senha) ? '' : 'A chave WEP tem 5 ou 13 caracteres, ou 10 ou 26 dígitos hexadecimais.'
  // WPA: frase de 8 a 63 caracteres ou chave de 64 dígitos hexadecimais
  return (senha.length >= 8 && senha.length <= 63) || /^[0-9a-f]{64}$/i.test(senha) ? '' : 'A senha WPA tem de 8 a 63 caracteres.'
}

export function erros({ ssid, senha, seguranca }: Rede) {
  const bytes = new TextEncoder().encode(ssid).length
  return {
    ssid: !ssid.trim() ? 'Informe o nome da rede, como aparece no celular.' : bytes > 32 ? 'O nome da rede passa de 32 bytes. Acentos e emojis contam mais de um.' : '',
    senha: erroSenha(senha, seguranca),
  }
}
