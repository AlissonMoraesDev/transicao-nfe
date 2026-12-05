const TABELA = Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
const crc = (b: Uint8Array) => (b.reduce((c, v) => TABELA[(c ^ v) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0

/** Grava a resolução no PNG (bloco pHYs): sem ela, editores e impressoras supõem 72 ou 96 DPI. */
export async function comDPI(blob: Blob, dpi: number) {
  const original = new Uint8Array(await blob.arrayBuffer())
  const bloco = new Uint8Array(21)
  const v = new DataView(bloco.buffer)
  v.setUint32(0, 9)
  bloco.set([0x70, 0x48, 0x59, 0x73], 4) // "pHYs"
  const porMetro = Math.round(dpi / 0.0254)
  v.setUint32(8, porMetro)
  v.setUint32(12, porMetro)
  v.setUint8(16, 1) // unidade: metro
  v.setUint32(17, crc(bloco.subarray(4, 17)))
  // logo depois da assinatura (8 bytes) e do bloco IHDR (25 bytes)
  return new Blob([original.subarray(0, 33), bloco, original.subarray(33)], { type: 'image/png' })
}
