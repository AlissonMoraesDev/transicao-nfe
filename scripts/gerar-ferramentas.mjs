/**
 * Gera o hub, as páginas das ferramentas e o sitemap. O texto fica em HTML estático para a busca.
 * Rode `npm run ferramentas` depois de mudar o catálogo. A página do Wi-Fi é escrita à mão.
 */
import fs from 'node:fs'

const SITE = 'https://databitsistemas.com.br'
const CATEGORIAS = [['vendas', 'Vendas & Pagamentos'], ['rh', 'RH & Operação'], ['documentos', 'Documentos & PDF'], ['ti', 'TI, Redes & Dev'], ['web', 'Marketing & Web']]

/* Palavras que a busca encontra além do nome e do resumo */
const CHAVES = {
  wifi: 'wifi internet senha rede cartaz', pix: 'pagamento br code copia e cola banco', whatsapp: 'zap wa.me conversa atendimento', barras: 'ean code128 etiqueta estoque', margem: 'preço lucro markup custo', 'horas-extras': 'salário adicional noturno clt folha', escala: 'turno folga 6x1 5x2 12x36 plantão', os: 'ordem de serviço assistência técnica conserto laudo', placas: 'aviso cartaz câmera sinalização acesso restrito', recibo: 'orçamento proposta comprovante', contrato: 'termo aceite garantia', assinatura: 'email gmail outlook html', pdf: 'juntar unir mesclar dividir separar páginas', xml: 'nota fiscal nfe nfce danfe chave de acesso', cftv: 'câmera hd dvr nvr gravação', nobreak: 'energia va kwh ups', senhas: 'password segurança', dev: 'cpf cnpj placa cep validador teste', subnet: 'ip máscara cidr rede broadcast ipv4', 'json-dev': 'json base64 jwt token formatador', webp: 'imagem foto compactar converter png jpg', utm: 'campanha link analytics marketing',
}
const LOCAL = 'Processado no seu navegador: o que você digita não é enviado a nenhum servidor.'

// [atalho, pasta, categoria, nome, resumo]
const t = (atalho, pasta, categoria, nome, resumo, pagina) => ({ atalho, pasta, categoria, nome, resumo, ...pagina })

const CATALOGO = [
  t('wifi', 'qr-code-wifi', 'vendas', 'Placa QR Code Wi-Fi', 'Placa 10 × 15, A5 ou A4, ou só o QR transparente, com a sua marca.'),
  t('pix', 'pix', 'vendas', 'QR Code PIX Estático', 'BR Code com Copia e Cola e placa para o balcão.', {
    titulo: 'Gerador de QR Code PIX Estático (BR Code) Grátis', descricao: 'Crie o QR Code PIX estático e o Copia e Cola com sua chave, com ou sem valor, e baixe a placa para imprimir.',
    intro: 'Informe sua chave e baixe o QR Code, o Copia e Cola e a placa de balcão.', cta: 'Quer receber pagamentos integrados ao seu sistema?', msg: 'Olá! Usei o gerador de PIX da DataBIT e quero falar sobre integrar pagamentos ao meu sistema.',
    dicas: [['Confira antes de imprimir', 'Leia o código no app do seu banco e verifique o nome e a chave que aparecem.'], ['Prefira a chave aleatória', 'Ela evita expor CPF, telefone ou e-mail em uma placa pública.'], ['Vigie a placa', 'Verifique de tempos em tempos se ninguém colou outro código por cima.']],
    faq: [['O QR Code estático confirma o pagamento sozinho?', 'Não. Confira o recebimento no app ou no extrato antes de entregar. Confirmação automática exige integração com o banco ou provedor (QR dinâmico).'], ['O mesmo código pode ser usado várias vezes?', 'Sim. O estático continua válido enquanto a chave existir. Com valor preenchido, ele sempre cobra aquele valor.'], ['Esta página recebe ou move dinheiro?', 'Não. Ela só monta o texto no padrão BR Code do Banco Central. O pagamento vai direto para a conta ligada à sua chave.']],
  }),
  t('whatsapp', 'link-whatsapp', 'vendas', 'Link WhatsApp + QR', 'Link direto com mensagem pronta e QR Code.', {
    titulo: 'Gerador de Link do WhatsApp com Mensagem e QR Code', descricao: 'Crie um link wa.me com mensagem pronta e baixe o QR Code para cartões, fachadas e embalagens.',
    intro: 'Digite o número e a mensagem, teste o link e baixe o QR Code.', cta: 'Quer organizar o atendimento da sua empresa?', msg: 'Olá! Usei o gerador de link de WhatsApp da DataBIT e quero falar sobre meu atendimento.',
    dicas: [['Escreva como o cliente', 'Uma mensagem curta dizendo de onde ele veio ajuda quem atende.'], ['Uma mensagem por canal', 'Use textos diferentes no balcão, no cartão e na embalagem para saber a origem.'], ['Teste antes de imprimir', 'Abra o link e confira se a conversa vai para o número certo.']],
    faq: [['O link é encurtado?', 'Não. É o link oficial wa.me com o número e a mensagem, sem intermediário.'], ['O link expira?', 'Não, enquanto o número continuar no WhatsApp.'], ['A mensagem é enviada sozinha?', 'Não. Ela aparece digitada e o cliente decide enviar.']],
  }),
  t('barras', 'codigo-de-barras', 'vendas', 'Código de Barras', 'EAN-13 e Code128 em PNG, SVG ou folha de etiquetas.', {
    titulo: 'Gerador de Código de Barras EAN-13 e Code128 com Etiquetas', descricao: 'Gere códigos de barras EAN-13 ou Code128, baixe em PNG ou SVG e imprima folhas de etiquetas A4.',
    intro: 'Gere o código, baixe a imagem ou imprima uma folha de etiquetas.', cta: 'Precisa ligar as etiquetas ao seu estoque ou caixa?', msg: 'Olá! Usei o gerador de código de barras da DataBIT e quero falar sobre automação comercial.',
    dicas: [['Imprima em tamanho real', 'Reduzir a página estreita as barras e atrapalha o leitor.'], ['Preto no branco', 'Papel colorido ou brilhante dificulta a leitura.'], ['Teste com o seu leitor', 'Passe uma etiqueta no equipamento antes de imprimir o lote.']],
    faq: [['Qual a diferença entre EAN-13 e Code128?', 'EAN-13 é o padrão numérico do varejo. Code128 aceita letras e números e é prático para controle interno.'], ['Posso inventar um EAN?', 'Só para teste. Para vender no varejo, o número precisa ser licenciado na GS1 Brasil.'], ['O que é o dígito verificador?', 'O último número do EAN-13, calculado a partir dos doze anteriores. A ferramenta calcula ou confere.']],
  }),
  t('margem', 'markup-margem', 'vendas', 'Calculadora de Markup & Margem', 'Preço sugerido, lucro por unidade e ponto de equilíbrio.', {
    titulo: 'Calculadora de Markup e Margem de Lucro Real', descricao: 'Calcule o preço de venda pela margem real, com taxas de cartão e impostos, o lucro por unidade e o ponto de equilíbrio.',
    intro: 'Informe custos e taxas e veja o preço que entrega a margem desejada.', cta: 'Quer ver essa margem direto no seu sistema de vendas?', msg: 'Olá! Usei a calculadora de margem da DataBIT e quero falar sobre um sistema para minha loja.',
    dicas: [['Margem não é markup', 'Somar 30% ao custo não dá 30% de margem sobre a venda.'], ['Inclua todas as taxas', 'Cartão, marketplace, comissão e impostos saem do preço de venda.'], ['Revise quando o custo mudar', 'Preço antigo com custo novo corrói o lucro sem aviso.']],
    faq: [['Como o preço é calculado?', 'Custo dividido por 1 menos a soma das taxas e da margem, todas em percentual sobre a venda.'], ['O que é ponto de equilíbrio?', 'Quantas unidades por mês pagam os custos fixos, considerando o lucro por unidade e um único produto.'], ['Por que 100% dá erro?', 'Se taxas e margem consomem todo o preço, não sobra nada para pagar o custo.']],
  }),
  t('recibo', 'recibo-orcamento', 'documentos', 'Recibo / Orçamento PDF', 'Itens, total e assinatura, sem cadastro.', {
    titulo: 'Gerador de Recibo e Orçamento em PDF sem Cadastro', descricao: 'Monte um recibo ou orçamento com itens e total e salve em PDF ou imprima, sem login.',
    intro: 'Preencha os dados, confira a prévia e imprima ou salve em PDF.', cta: 'Cansou de fazer orçamento um por um?', msg: 'Olá! Usei o gerador de orçamento da DataBIT e quero falar sobre um sistema para minha empresa.',
    dicas: [['Descreva o que está incluso', 'Itens claros evitam discussão depois.'], ['Informe a validade', 'Protege você de mudanças de preço.'], ['Guarde uma cópia', 'Salve o PDF: a página não guarda histórico.']],
    faq: [['Recibo substitui nota fiscal?', 'Não. Quando a nota for obrigatória, emita o documento fiscal.'], ['Como salvo em PDF?', 'Toque em Imprimir / Salvar PDF e escolha salvar como PDF na janela de impressão.'], ['Os dados ficam salvos?', 'Não. Ao fechar a aba, o preenchimento se perde.']],
  }),
  t('contrato', 'contrato-entrega', 'documentos', 'Contrato & Termo de Entrega', 'Cláusulas editáveis de serviço, garantia e assinatura.', {
    titulo: 'Modelo de Contrato de Serviço e Termo de Entrega em PDF', descricao: 'Preencha um contrato simples de serviço ou um termo de entrega, edite as cláusulas e salve em PDF.',
    intro: 'Escolha o modelo, edite as cláusulas e imprima ou salve em PDF.', cta: 'Quer contratos e entregas controlados em um sistema?', msg: 'Olá! Usei o modelo de contrato da DataBIT e quero falar sobre um sistema de gestão.',
    dicas: [['Detalhe o serviço', 'Diga o que será feito, o que fica de fora e o prazo.'], ['Assine as duas vias', 'Cada parte fica com uma cópia.'], ['Peça revisão jurídica', 'O modelo é genérico e não cobre todas as situações.']],
    faq: [['Este modelo tem validade jurídica?', 'Um contrato assinado pode valer entre as partes, mas este texto é genérico e não passou por análise do seu caso. Consulte um advogado.'], ['Posso mudar as cláusulas?', 'Sim, todas são editáveis antes de imprimir.'], ['Posso assinar digitalmente?', 'Salve o PDF e use o serviço de assinatura de sua preferência.']],
  }),
  t('assinatura', 'assinatura-email', 'documentos', 'Assinatura de E-mail HTML', 'Pronta para colar no Gmail, Outlook ou Apple Mail.', {
    titulo: 'Gerador de Assinatura de E-mail HTML Corporativa', descricao: 'Crie uma assinatura de e-mail em HTML com nome, cargo, contatos e logo e copie para o seu programa de e-mail.',
    intro: 'Preencha os dados e cole a assinatura no seu e-mail.', cta: 'Precisa padronizar o e-mail de toda a equipe?', msg: 'Olá! Usei o gerador de assinatura da DataBIT e quero falar sobre a TI da minha empresa.',
    dicas: [['Menos é mais', 'Nome, cargo e um ou dois contatos bastam.'], ['Logo publicada em https', 'Hospede a imagem no site da empresa.'], ['Teste no celular', 'Envie para você e abra no telefone.']],
    faq: [['Como colar no Gmail?', 'Abra Configurações, Ver todas as configurações, Assinatura, crie uma e cole.'], ['E no Outlook ou Apple Mail?', 'Abra o campo de assinatura nas configurações e cole. No Apple Mail, desmarque a opção de usar sempre a fonte padrão.'], ['A imagem não aparece. Por quê?', 'O endereço precisa ser público e em https, e alguns destinatários bloqueiam imagens.']],
  }),
  t('cftv', 'calculadora-cftv', 'ti', 'Calculadora HD/NVR (CFTV)', 'Quantos TB e quanta banda suas câmeras pedem.', {
    titulo: 'Calculadora de HD para CFTV (NVR/DVR) e Banda', descricao: 'Estime o tamanho do HD e a banda do CFTV pela quantidade de câmeras, resolução, compressão e dias de gravação.',
    intro: 'Estime o disco e a banda antes de comprar o gravador.', cta: 'Quer um projeto de câmeras dimensionado?', msg: 'Olá! Usei a calculadora de CFTV da DataBIT e quero um projeto de segurança eletrônica.',
    dicas: [['Confira a taxa real', 'O manual da câmera informa a taxa de bits configurável.'], ['Deixe folga', 'Cenas com muito movimento gravam mais.'], ['Use disco para vigilância', 'Eles são feitos para gravação contínua.']],
    faq: [['Como o cálculo é feito?', 'Taxa por câmera vezes quantidade, horas e dias, convertida em terabytes decimais, como os fabricantes de HD anunciam.'], ['H.265 economiza quanto?', 'Aqui consideramos metade da taxa do H.264, e 35% para H.265+. São referências, o resultado depende da cena e do equipamento.'], ['O gravador aceita qualquer HD?', 'Não. Verifique o limite por baia e a banda de entrada do modelo.']],
  }),
  t('nobreak', 'calculadora-nobreak', 'ti', 'Calculadora de Nobreak & Consumo', 'Capacidade em VA e custo mensal de energia.', {
    titulo: 'Calculadora de Nobreak (VA) e Consumo de Energia', descricao: 'Some a potência dos equipamentos, veja a capacidade recomendada do nobreak em VA e estime o consumo mensal em kWh e reais.',
    intro: 'Liste os equipamentos e veja a capacidade e o custo estimado.', cta: 'Precisa proteger servidores, rede e caixas?', msg: 'Olá! Usei a calculadora de nobreak da DataBIT e quero um projeto de infraestrutura.',
    dicas: [['Leia a etiqueta', 'A potência real do seu aparelho vale mais que o valor típico.'], ['Não ligue impressora a laser', 'O pico de consumo dela costuma sobrecarregar nobreaks pequenos.'], ['Pense na autonomia', 'O tempo sem energia depende das baterias do modelo escolhido.']],
    faq: [['Qual a diferença entre W e VA?', 'W é a potência consumida; VA é a potência aparente. A relação entre elas é o fator de potência.'], ['Por que fator 0,7?', 'É um valor conservador usado como referência. Ajuste conforme a ficha do nobreak.'], ['O custo é exato?', 'Não. Considera os equipamentos ligados na potência informada durante todas as horas.']],
  }),
  t('senhas', 'gerador-de-senhas', 'ti', 'Gerador de Senhas Seguras', 'Senhas fortes com medidor, geradas no aparelho.', {
    titulo: 'Gerador de Senhas Fortes com Medidor de Força', descricao: 'Gere senhas aleatórias fortes no próprio navegador e veja a entropia e o tempo estimado para quebrá-las.',
    intro: 'Escolha o tamanho e copie uma senha gerada no seu aparelho.', cta: 'Quer revisar a segurança de acessos da empresa?', msg: 'Olá! Usei o gerador de senhas da DataBIT e quero falar sobre segurança da informação.',
    dicas: [['Uma senha por serviço', 'Assim um vazamento não abre as outras contas.'], ['Use um gerenciador', 'Ele guarda senhas longas por você.'], ['Ative a verificação em duas etapas', 'Protege mesmo que a senha vaze.']],
    faq: [['A senha passa pela internet?', 'Não. É sorteada pelo gerador criptográfico do navegador e não é enviada nem salva.'], ['O que é entropia?', 'Uma medida de quantas combinações são possíveis. Quanto mais bits, mais difícil adivinhar.'], ['Qual tamanho usar?', 'Para contas importantes, 16 caracteres ou mais com vários tipos.']],
  }),
  t('dev', 'dados-de-teste', 'ti', 'Dados de Teste & CEP', 'CPF, CNPJ e placa para homologação, e busca de CEP.', {
    titulo: 'Gerador e Validador de CPF e CNPJ para Testes + Busca CEP', descricao: 'Gere CPF, CNPJ (inclusive alfanumérico) e placa Mercosul para homologar software, valide dígitos e consulte CEP.',
    intro: 'Dados matemáticos para testar sistemas, validação e consulta de CEP.', privacidade: 'Geração e validação acontecem no navegador. Só a busca de CEP consulta o serviço externo ViaCEP.', cta: 'Precisa de um sistema com validações bem feitas?', msg: 'Olá! Usei as ferramentas de desenvolvimento da DataBIT e quero falar sobre um sistema.',
    dicas: [['Só em homologação', 'Não use dados sorteados em cadastros reais.'], ['Valide no servidor também', 'A checagem na tela não basta.'], ['Prepare o CNPJ com letras', 'Campos numéricos precisam aceitar o formato alfanumérico.']],
    faq: [['Os documentos gerados existem?', 'São números sorteados com dígitos verificadores corretos. Podem coincidir por acaso com um real, por isso use só em testes.'], ['O que é o CNPJ alfanumérico?', 'Formato da Receita Federal em que as doze primeiras posições aceitam letras, previsto para novas inscrições a partir de julho de 2026.'], ['De onde vem o endereço?', 'Do serviço público viacep.com.br, que recebe o CEP consultado.']],
  }),
  t('webp', 'conversor-webp', 'web', 'Compressor & Conversor WebP', 'Várias imagens de uma vez, com o antes e depois.', {
    titulo: 'Conversor e Compressor de Imagens para WebP em Lote', descricao: 'Converta PNG e JPG em WebP no navegador, várias de uma vez, e veja quanto cada arquivo diminuiu.',
    intro: 'Reduza o peso das fotos sem enviá-las a nenhum servidor.', cta: 'Seu site ou loja virtual está lento?', msg: 'Olá! Usei o conversor WebP da DataBIT e quero falar sobre meu site.',
    dicas: [['Redimensione fotos grandes', 'Fotos de celular costumam ser maiores que o necessário.'], ['Compare a qualidade', 'Confira textos e detalhes antes de publicar.'], ['Guarde o original', 'A compressão com perdas não volta atrás.']],
    faq: [['As imagens são enviadas?', 'Não. A conversão usa o canvas do próprio navegador.'], ['Por que um arquivo ficou maior?', 'Imagens já bem comprimidas ou muito simples podem não ganhar. Use o original nesses casos.'], ['O que se perde?', 'Metadados como data e localização não são copiados, e animações viram um quadro só.']],
  }),
  t('utm', 'link-utm', 'web', 'Link UTM + QR', 'URLs de campanha com QR Code na hora.', {
    titulo: 'Gerador de Link UTM com QR Code', descricao: 'Monte URLs com utm_source, utm_medium e utm_campaign, copie e gere o QR Code para medir suas campanhas.',
    intro: 'Monte o endereço da campanha e leve o QR Code para o material impresso.', cta: 'Quer medir o que traz cliente?', msg: 'Olá! Usei o gerador de UTM da DataBIT e quero falar sobre meu site e minhas campanhas.',
    dicas: [['Padronize os nomes', 'Letras minúsculas e sem variações evitam relatórios divididos.'], ['Não marque links internos', 'UTM dentro do próprio site atrapalha a origem da visita.'], ['Teste o endereço', 'Abra o link antes de imprimir.']],
    faq: [['Para que servem os parâmetros UTM?', 'Dizem à ferramenta de análise de onde veio a visita: origem, mídia e campanha.'], ['O QR Code expira?', 'Não. Ele guarda o endereço; funciona enquanto a página existir.'], ['A página mede os cliques?', 'Não. A medição é feita pela ferramenta de análise do seu site.']],
  }),
  t('horas-extras', 'horas-extras', 'rh', 'Horas Extras & Adicional Noturno', 'Valor da hora, extras 50% e 100% e total bruto estimado.', {
    titulo: 'Calculadora de Horas Extras e Adicional Noturno', descricao: 'Calcule o valor da hora, horas extras de 50% e 100%, adicional noturno com hora reduzida e o total bruto estimado.',
    intro: 'Informe salário, carga mensal e horas do período.', cta: 'Quer controlar ponto e escalas em um sistema?', msg: 'Olá! Usei a calculadora de horas extras da DataBIT e quero falar sobre um sistema de gestão.',
    dicas: [['Veja a convenção coletiva', 'Ela pode prever percentuais maiores que os mínimos.'], ['Registre o ponto', 'O cálculo só vale com horas bem apuradas.'], ['Feche com a contabilidade', 'Reflexos e descontos não entram nesta estimativa.']],
    faq: [['Como se acha o valor da hora?', 'Salário base dividido pela carga mensal; para 44 horas semanais costuma-se usar 220.'], ['O que é a hora noturna reduzida?', 'No trabalho urbano, entre 22h e 5h, cada 52 minutos e 30 segundos contam como uma hora.'], ['O total é o líquido?', 'Não. É bruto e estimado, sem DSR, reflexos, INSS ou imposto de renda.']],
  }),
  t('escala', 'escala-de-trabalho', 'rh', 'Gerador de Escala de Trabalho', 'Grade mensal 6x1, 5x2 e 12x36 para imprimir.', {
    titulo: 'Gerador de Escala de Trabalho 6x1, 5x2 e 12x36', descricao: 'Monte a escala mensal da equipe nos regimes 6x1, 5x2 ou 12x36 e imprima ou salve em PDF.',
    intro: 'Liste a equipe, escolha o regime e a data inicial.', cta: 'Quer escalas ligadas ao ponto e à folha?', msg: 'Olá! Usei o gerador de escala da DataBIT e quero falar sobre um sistema de operação.',
    dicas: [['Publique com antecedência', 'A equipe se organiza melhor.'], ['Confira os domingos', 'Há regras sobre folga dominical conforme a atividade.'], ['Revise a cada mudança legal', 'Regras de jornada podem mudar.']],
    faq: [['A escala atende a lei?', 'A ferramenta apenas repete o ciclo. Verifique legislação e convenção com quem cuida do RH.'], ['Como funciona o 12x36?', 'A pessoa trabalha um dia e folga o seguinte; com a alternância marcada, a equipe se reveza.'], ['A escala fica salva?', 'Não. Imprima ou salve em PDF antes de fechar.']],
  }),
  t('os', 'ordem-de-servico', 'rh', 'Gerador de Ordem de Serviço', 'OS com equipamento, laudo, peças e assinaturas.', {
    titulo: 'Gerador de Ordem de Serviço (OS) em PDF Grátis', descricao: 'Preencha cliente, equipamento, defeito, laudo, peças e serviços com soma automática e salve a OS em PDF.',
    intro: 'Preencha a ordem de serviço e imprima ou salve em PDF.', cta: 'Quer acompanhar todas as ordens em um sistema?', msg: 'Olá! Usei o gerador de OS da DataBIT e quero falar sobre um sistema para minha assistência.',
    dicas: [['Descreva o estado do equipamento', 'Registre riscos, acessórios e o que foi entregue.'], ['Peça aprovação', 'Assinatura antes do serviço evita disputa.'], ['Numere em sequência', 'Facilita achar o histórico.']],
    faq: [['Ordem de serviço substitui nota fiscal?', 'Não. Emita o documento fiscal quando for obrigatório.'], ['Dá para ter histórico?', 'Aqui não: nada é salvo. Guarde o PDF ou use um sistema.'], ['Como salvo em PDF?', 'Toque em Imprimir / Salvar PDF e escolha salvar como PDF.']],
  }),
  t('placas', 'placas-e-avisos', 'rh', 'Placas & Avisos A4', 'Monitoramento, Wi-Fi, acesso restrito e avisos.', {
    titulo: 'Gerador de Placas e Avisos A4 para Empresas', descricao: 'Crie placas de ambiente monitorado, Wi-Fi para clientes, acesso restrito ou aviso próprio, com logo e cor, para imprimir em A4.',
    intro: 'Escolha o modelo, ajuste o texto e imprima em A4.', cta: 'Precisa instalar câmeras ou controle de acesso?', msg: 'Olá! Usei o gerador de placas da DataBIT e quero falar sobre segurança eletrônica.',
    dicas: [['Posicione na entrada', 'O aviso deve ser visto antes de entrar na área.'], ['Texto curto', 'Placa se lê andando.'], ['Cuide das imagens gravadas', 'Quem filma pessoas precisa tratar as gravações conforme a LGPD.']],
    faq: [['A placa atende exigências legais?', 'Há locais com texto obrigatório definido por lei ou norma. Confirme a regra da sua cidade e atividade.'], ['E a placa com QR Code do Wi-Fi?', 'Use a ferramenta Placa QR Code Wi-Fi.'], ['Como imprimir maior?', 'Baixe o PNG em 300 DPI e envie à gráfica.']],
  }),
  t('pdf', 'juntar-e-dividir-pdf', 'documentos', 'Mesclar & Dividir PDF', 'Una arquivos ou extraia páginas sem enviar nada.', {
    titulo: 'Juntar e Dividir PDF no Navegador, sem Upload', descricao: 'Una vários PDFs ou extraia intervalos de páginas direto na memória do navegador, sem enviar os arquivos a servidores.',
    intro: 'Escolha os arquivos, ordene e baixe o resultado.', cta: 'Quer organizar os documentos da empresa?', msg: 'Olá! Usei a ferramenta de PDF da DataBIT e quero falar sobre gestão de documentos.',
    dicas: [['Confira a ordem', 'Use as setas antes de unir.'], ['Guarde os originais', 'Alguns recursos do PDF podem se perder.'], ['Arquivos grandes pedem memória', 'No celular, trabalhe com lotes menores.']],
    faq: [['Os arquivos são enviados?', 'Não. A junção e a extração acontecem na memória do seu navegador.'], ['Funciona com PDF protegido?', 'Não. Arquivos criptografados ou com senha são recusados.'], ['A assinatura digital continua válida?', 'Não conte com isso: alterar o arquivo invalida assinaturas.']],
  }),
  t('xml', 'leitor-xml-nfe', 'documentos', 'Leitor de XML NF-e / NFC-e', 'Emitente, destinatário, itens, valores e chave.', {
    titulo: 'Leitor e Visualizador de XML de NF-e e NFC-e', descricao: 'Abra o XML da NF-e ou NFC-e no navegador e veja emitente, destinatário, itens, totais e chave de acesso, com impressão resumida.',
    intro: 'Abra o XML e veja a nota de forma legível.', cta: 'Quer importar XML direto no seu sistema?', msg: 'Olá! Usei o leitor de XML da DataBIT e quero falar sobre integração com meu sistema.',
    dicas: [['Guarde o XML', 'É ele o documento; o resumo é só leitura.'], ['Confira a chave no portal', 'A consulta oficial mostra a situação atual.'], ['Cuidado ao compartilhar', 'O XML contém dados de pessoas e empresas.']],
    faq: [['Isto é um DANFE?', 'Não. É um resumo de leitura, sem valor fiscal.'], ['A nota é validada?', 'Não. A ferramenta não verifica assinatura nem consulta a SEFAZ.'], ['Lê NFS-e ou CT-e?', 'Não. Apenas NF-e (modelo 55) e NFC-e (modelo 65).']],
  }),
  t('subnet', 'calculadora-sub-redes', 'ti', 'Calculadora de Sub-redes IP', 'Máscara, rede, hosts e broadcast de /8 a /32.', {
    titulo: 'Calculadora de Sub-redes IPv4 (CIDR)', descricao: 'Informe o IPv4 e o prefixo e veja máscara, endereço de rede, primeiro e último host, broadcast e IPs utilizáveis.',
    intro: 'Digite o endereço e o prefixo.', cta: 'Precisa segmentar a rede da empresa?', msg: 'Olá! Usei a calculadora de sub-redes da DataBIT e quero falar sobre a rede da minha empresa.',
    dicas: [['Planeje folga', 'Escolha um bloco que comporte o crescimento.'], ['Separe por função', 'Visitantes, câmeras e computadores em redes diferentes.'], ['Documente', 'Anote o que cada faixa atende.']],
    faq: [['Quantos IPs tem um /24?', '256 endereços, 254 utilizáveis.'], ['Por que se perdem dois?', 'O primeiro identifica a rede e o último é o broadcast.'], ['E o /31?', 'Em enlaces ponto a ponto os dois endereços são usados (RFC 3021).']],
  }),
  t('json-dev', 'json-base64-jwt', 'ti', 'JSON, Base64 & JWT', 'Formate JSON, converta Base64 e inspecione tokens.', {
    titulo: 'Formatador JSON, Base64 e Decodificador JWT', descricao: 'Valide e formate JSON, codifique e decodifique Base64 com acentos e inspecione o cabeçalho e o conteúdo de tokens JWT.',
    intro: 'Três utilitários de desenvolvimento em abas.', cta: 'Precisa integrar sistemas por API?', msg: 'Olá! Usei as ferramentas de desenvolvimento da DataBIT e quero falar sobre integrações.',
    dicas: [['Base64 não é criptografia', 'Qualquer um decodifica.'], ['Não guarde segredo no payload', 'O conteúdo do JWT é legível.'], ['Verifique no servidor', 'A assinatura precisa ser conferida pela aplicação.']],
    faq: [['O token é enviado?', 'Não. A leitura é feita no navegador.'], ['A assinatura é verificada?', 'Não. Só o cabeçalho e o conteúdo são decodificados.'], ['Aceita Base64 de URL?', 'Sim, na decodificação.']],
  }),
]

const esc = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const trilha = (itens) => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) })

function pagina({ titulo, descricao, url, ld, corpo, atributos = '', script }) {
  return `<!doctype html>
<!-- Gerado por scripts/gerar-ferramentas.mjs: edite o catálogo, não este arquivo. -->
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#F8FAFC" />
    <title>${esc(titulo)} | DataBIT</title>
    <meta name="description" content="${esc(descricao)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${SITE}${url}" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="DataBIT Sistemas" />
    <meta property="og:title" content="${esc(titulo)}" />
    <meta property="og:description" content="${esc(descricao)}" />
    <meta property="og:url" content="${SITE}${url}" />
    <meta property="og:image" content="${SITE}/og-databit.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }, null, 2)}
    </script>
    <link rel="preload" href="/src/assets/fonts/archivo-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/src/assets/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  </head>
  <body${atributos}>
    <div id="topo"></div>
    <main>
${corpo}
    </main>
    <div id="rodape"></div>
    <script type="module" src="${script}"></script>
  </body>
</html>
`
}

for (const f of CATALOGO.filter((f) => f.titulo)) {
  const url = `/ferramentas/${f.pasta}/`
  const corpo = `      <div class="faixa pb-8 pt-6">
        <nav aria-label="Você está em" class="trilha text-sm"><a href="../">Ferramentas</a> / ${esc(f.nome)}</nav>
        <h1 class="titulo-pagina mt-3">${esc(f.nome)}</h1>
        <p class="mt-4 max-w-[65ch] text-lg">${esc(f.intro)}</p>
        <p class="selo"><span aria-hidden="true">🔒</span> ${esc(f.privacidade ?? LOCAL)}</p>
        <noscript><p class="mt-4 font-semibold">Ative o JavaScript para usar a ferramenta.</p></noscript>
      </div>
      <div id="ferramenta"></div>
      <article class="texto faixa pb-16 pt-6">
        <h2>Boas práticas</h2>
${f.dicas.map(([a, b]) => `        <h3 class="mt-6">${esc(a)}</h3>\n        <p>${esc(b)}</p>`).join('\n')}
        <div id="convite" class="mt-8 min-h-72 max-w-3xl sm:min-h-64" data-titulo="${esc(f.cta)}" data-mensagem="${esc(f.msg)}"></div>
        <h2>Perguntas frequentes</h2>
${f.faq.map(([a, b]) => `        <details>\n          <summary>${esc(a)}</summary>\n          <p>${esc(b)}</p>\n        </details>`).join('\n')}
      </article>`
  const ld = [
    { '@type': 'WebApplication', name: f.nome, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Navegador', inLanguage: 'pt-BR', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' }, publisher: { '@type': 'Organization', name: 'DataBIT Sistemas', url: SITE } },
    { '@type': 'FAQPage', mainEntity: f.faq.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) },
    trilha([['Início', '/'], ['Ferramentas', '/ferramentas/'], [f.nome, url]]),
  ]
  fs.mkdirSync(`ferramentas/${f.pasta}`, { recursive: true })
  fs.writeFileSync(`ferramentas/${f.pasta}/index.html`, pagina({ titulo: f.titulo, descricao: f.descricao, url, ld, corpo, atributos: ` data-ferramenta="${f.atalho}"`, script: '/src/ferramentas/main.tsx' }))
}

const botao = (id, nome, n) => `          <button type="button" class="filtro" data-filtro="${id}" aria-pressed="${id === 'todas'}">${esc(nome)}${n === null ? ' <span data-conta></span>' : ` (${n})`}</button>`
const cartao = (f) => `            <li class="relative flex" data-item="${f.atalho}" data-busca="${esc(`${f.nome} ${f.resumo} ${CHAVES[f.atalho] ?? ''}`)}"><a href="${f.pasta}/" data-atalho="${f.atalho}" class="service-card"><h3 class="pr-12 text-lg font-bold">${esc(f.nome)}</h3><p class="mt-2 text-sm">${esc(f.resumo)}</p><span class="mt-auto pt-4 text-sm font-semibold text-blue-700">Abrir →</span></a><button type="button" class="estrela" data-estrela="${f.atalho}" aria-pressed="false" aria-label="Favoritar ${esc(f.nome)}" hidden>★</button></li>`
const hub = `      <section class="faixa py-10 lg:py-16">
        <h1 class="titulo-pagina">Ferramentas gratuitas</h1>
        <p class="mt-4 max-w-[60ch] text-lg">${CATALOGO.length} utilitários para o dia a dia, direto no navegador e sem cadastro.</p>
        <div role="search" class="mt-8 max-w-2xl">
          <label for="busca" class="block text-sm font-semibold text-slate-900">Buscar ferramenta</label>
          <input id="busca" type="search" class="campo" placeholder="Ex.: pix, pdf, escala" autocomplete="off" aria-keyshortcuts="/ Control+K Meta+K" />
          <p class="mt-1.5 hidden text-sm lg:block">Atalhos: <kbd>/</kbd> ou <kbd>Ctrl</kbd> + <kbd>K</kbd>. <kbd>Esc</kbd> limpa.</p>
        </div>
        <div role="group" aria-label="Filtrar por categoria" class="filtros mt-5">
${[botao('todas', 'Todas', CATALOGO.length), botao('favoritos', '★ Favoritos', null), ...CATEGORIAS.map(([id, nome]) => botao(id, nome, CATALOGO.filter((f) => f.categoria === id).length))].join('\n')}
        </div>
        <p id="achados" role="status" class="mt-4 text-sm font-semibold text-slate-900"></p>
        <section id="favoritas" aria-labelledby="cat-favoritas" class="mt-6" hidden>
          <h2 id="cat-favoritas" class="text-2xl">Meus Favoritos</h2>
          <p id="sem-favoritas" class="mt-3">Toque na estrela de uma ferramenta para fixá-la aqui. A escolha fica guardada neste navegador.</p>
          <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"></ul>
        </section>
${CATEGORIAS.map(([id, nome]) => `        <section data-categoria="${id}" aria-labelledby="cat-${id}" class="mt-10">
          <h2 id="cat-${id}" class="text-2xl">${esc(nome)}</h2>
          <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
${CATALOGO.filter((f) => f.categoria === id).map(cartao).join('\n')}
          </ul>
        </section>`).join('\n')}
      </section>`
fs.writeFileSync('ferramentas/index.html', pagina({
  titulo: 'Ferramentas Gratuitas Online para Empresas', descricao: 'PIX, Wi-Fi, ordem de serviço, escala, horas extras, PDF, XML, código de barras, sub-redes e mais: ferramentas gratuitas no navegador.',
  url: '/ferramentas/', corpo: hub, script: '/src/ferramentas/hub.tsx',
  ld: [{ '@type': 'CollectionPage', name: 'Ferramentas gratuitas', url: `${SITE}/ferramentas/`, hasPart: CATALOGO.map((f) => ({ '@type': 'WebApplication', name: f.nome, url: `${SITE}/ferramentas/${f.pasta}/` })) }, trilha([['Início', '/'], ['Ferramentas', '/ferramentas/']])],
}))

const enderecos = ['/', '/ferramentas/', ...CATALOGO.map((f) => `/ferramentas/${f.pasta}/`)]
fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${enderecos.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
console.log(`${CATALOGO.length} ferramentas, ${enderecos.length} endereços no sitemap`)
