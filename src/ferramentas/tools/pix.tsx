import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { BotaoCopiar } from '../../landing/BotaoCopiar'
import { brCode, brl, chavePix, numero, semAcento, type TipoChave } from '../regras'
import { Alerta, apelido, Area, baixar, Bancada, BotaoAcao, Campo, EnviarImagem, Imprimir, Opcao, paraPNG, Selecao, useCampos } from '../ui'
import { carregarFontes, desenhar, TAMANHOS, type Placa } from '../wifi/placa'
import { comDPI } from '../wifi/png'

const TIPOS = [['aleatoria', 'Chave aleatória'], ['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['email', 'E-mail'], ['telefone', 'Celular']] as const
const FORMATOS = [['foto', TAMANHOS.foto.nome], ['a5', TAMANHOS.a5.nome], ['a4', TAMANHOS.a4.nome], ['qr', TAMANHOS.qr.nome]] as const

export default function Pix() {
  const [v, m] = useCampos({ tipo: 'aleatoria', chave: '', nome: '', cidade: '', valor: '', txid: '', descricao: '', titulo: 'Pague com PIX', formato: 'foto' })
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)
  const [centro, setCentro] = useState(false)
  const [marca, setMarca] = useState(true)
  const previa = useRef<HTMLCanvasElement>(null)

  const chave = chavePix(v.tipo as TipoChave, v.chave)
  const valor = numero(v.valor)
  const falhas = {
    chave: chave ? '' : 'Confira a chave: ela não corresponde ao tipo escolhido.',
    nome: semAcento(v.nome).trim() ? '' : 'Informe o nome de quem recebe.',
    cidade: semAcento(v.cidade).trim() ? '' : 'Informe a cidade.',
    valor: v.valor.trim() === '' || (valor > 0 && valor < 1e9) ? '' : 'Informe um valor maior que zero ou deixe em branco.',
  }
  const valido = Object.values(falhas).every((f) => !f)
  const codigo = valido ? brCode({ chave: chave!, nome: v.nome, cidade: v.cidade, valor: valor > 0 ? valor : undefined, txid: v.txid, descricao: v.descricao }) : null
  const formato = v.formato as Placa['tamanho']
  const placa: Placa = {
    codigo, titulo: v.titulo.trim() || 'Pague com PIX', subtitulo: 'Abra o app do seu banco e leia o código', rodape: '',
    cor: '#0F172A', fundo: '#FFFFFF', qrColorido: false, tamanho: formato, logo, logoTopo: !!logo, logoCentro: centro, assinatura: marca,
    falta: 'Preencha chave, nome e cidade',
    dados: [['Recebedor', semAcento(v.nome).trim().slice(0, 25) || 'Nome do recebedor'], ...(valor > 0 ? ([['Valor', brl(valor)]] as Placa['dados']) : [])],
  }
  const resumo = JSON.stringify({ ...placa, logo: logo?.src })
  useEffect(() => {
    carregarFontes(v.titulo + v.nome).then(() => previa.current && desenhar(previa.current, placa, 800))
  }, [resumo])

  const gerar = () => {
    const c = document.createElement('canvas')
    desenhar(c, placa, Math.round((TAMANHOS[formato].mm[0] / 25.4) * 300))
    return c
  }
  const [mm, alt] = TAMANHOS[formato].mm
  const imagem = codigo && previa.current ? gerar : null

  return (
    <Bancada
      resultado={
        <div className="grid gap-3">
          <canvas ref={previa} width={800} height={Math.round((800 * alt) / mm)} role="img" aria-label="Prévia da placa PIX" className={`mx-auto block h-auto max-h-[70dvh] w-auto max-w-full rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 ${formato === 'qr' ? 'xadrez' : 'bg-white'}`} />
          {codigo ? (
            <>
              <BotaoCopiar texto={codigo} rotulo="Copiar PIX Copia e Cola" feito="Código copiado!" className="btn btn-primary min-h-12" />
              <BotaoAcao icone={Download} onClick={async () => baixar(await comDPI(await paraPNG(gerar()), 300), `placa-pix-${apelido(v.nome, 'recebedor')}.png`)}>Baixar PNG (300 DPI)</BotaoAcao>
              {imagem && <Imprimir principal={false} pagina={`size: ${mm}mm ${alt}mm; margin: 0`}><ImagemPlaca gerar={imagem} mm={mm} alt={alt} /></Imprimir>}
              <code className="block break-all rounded-xl bg-slate-100 p-3 font-mono text-xs text-slate-900">{codigo}</code>
            </>
          ) : (
            <p className="text-center text-sm">Os botões aparecem quando chave, nome e cidade estiverem corretos.</p>
          )}
          <Alerta>Antes de divulgar, leia o código no app do seu banco e confira o nome e a chave do recebedor. Não é preciso concluir o pagamento.</Alerta>
        </div>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Selecao rotulo="Tipo de chave" valor={v.tipo} mudar={m('tipo')} opcoes={TIPOS} />
        <Campo rotulo="Chave PIX" valor={v.chave} mudar={m('chave')} erro={falhas.chave} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <Campo rotulo="Nome do recebedor" valor={v.nome} mudar={m('nome')} erro={falhas.nome} maxLength={25} ajuda="Até 25 letras, sem acentos no código." />
        <Campo rotulo="Cidade" valor={v.cidade} mudar={m('cidade')} erro={falhas.cidade} maxLength={15} />
        <Campo rotulo="Valor (opcional)" valor={v.valor} mudar={m('valor')} erro={falhas.valor} inputMode="decimal" placeholder="Em branco: o pagador digita" />
        <Campo rotulo="Identificador (opcional)" valor={v.txid} mudar={m('txid')} maxLength={25} ajuda="Só letras e números." />
        <Area className="sm:col-span-2" linhas={2} rotulo="Descrição (opcional)" valor={v.descricao} mudar={m('descricao')} />
        <Campo rotulo="Título da placa" valor={v.titulo} mudar={m('titulo')} maxLength={40} />
        <Selecao rotulo="Formato" valor={v.formato} mudar={m('formato')} opcoes={FORMATOS} />
      </div>
      <div className="mt-5">
        <EnviarImagem imagem={logo} mudar={setLogo} rotulo="Enviar logo (opcional)" />
        {logo && <Opcao marcado={centro} mudar={setCentro}>Logo no meio do QR Code</Opcao>}
        {formato !== 'qr' && <Opcao marcado={marca} mudar={setMarca}>Mostrar a linha "gerada em databitsistemas.com.br"</Opcao>}
      </div>
    </Bancada>
  )
}

function ImagemPlaca({ gerar, mm, alt }: { gerar: () => HTMLCanvasElement; mm: number; alt: number }) {
  const [src] = useState(() => gerar().toDataURL('image/png'))
  return <img src={src} alt="" style={{ width: `${mm}mm`, height: `${alt - 0.5}mm` }} />
}
