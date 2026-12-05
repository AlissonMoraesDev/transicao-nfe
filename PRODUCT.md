# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

O repositório tem dois entregáveis independentes, descritos em cada seção. A landing inclui as ferramentas gratuitas (`ferramentas/`): um hub com categorias, busca e favoritos (guardados só no navegador) e 22 ferramentas (Wi-Fi, PIX, WhatsApp, código de barras, margem, horas extras, escala, ordem de serviço, placas, recibo, contrato, assinatura de e-mail, juntar e dividir PDF, leitor de XML de NF-e/NFC-e, CFTV, nobreak, senhas, dados de teste e CEP, sub-redes, JSON/Base64/JWT, WebP e UTM), sem cadastro; nada digitado é salvo ou enviado, com uma exceção declarada na página (o CEP consultado vai ao ViaCEP). Estimativas se identificam como estimativas, modelos de documento não prometem validade jurídica impostos aparecem como campo genérico e o leitor de XML só exibe o arquivo, sem validar nem consultar a SEFAZ. A regra de não tratar de assunto fiscal vale para a página institucional. A assinatura em placas e documentos é discreta e pode ser ocultada, e o hub lista só ferramentas que funcionam. As regras de conteúdo de um não valem para o outro.

## Users

### Apresentação (`index.html`)

Consultores da DataBIT Sistemas que conduzem reuniões com empresas de qualquer segmento que vendem a clientes PJ ou órgãos públicos (varejo, material de construção, distribuidoras, autopeças e oficinas, papelarias, supermercados, serviços, postos) e com as equipes de gestão, compras e finanças. A apresentação é projetada em sala e conduzida por teclado ou toque.

### Landing page (`landing.html`)

Empresas, condomínios e pessoas que querem contratar tecnologia: sistema, aplicativo, integração, rede, consultoria, automação comercial ou residencial e segurança eletrônica. Chegam pelo navegador, muitas vezes no celular, comparam e pedem contato.

## Product Purpose

### Apresentação (`index.html`)

Guia interativo que explica a vedação, a partir de 14/12/2026, de NF-e de saída que referencie NFC-e (Ajustes SINIEF 32/2025 e 29/2026), a operação anterior e o fluxo novo: pedido ou requisição (controle interno), NF-e modelo 55 na saída de cada venda e fatura de cobrança consolidada por cliente e centro de custo. O Ajuste SINIEF 11/2025 foi revogado (Ajuste SINIEF 12/2026): NFC-e com CNPJ continua permitida. Não propor romaneio sem valor fiscal com NF-e única no fechamento. Sucesso é o cliente sair entendendo a regra, o fluxo e um plano de ação marcado.

### Landing page (`landing.html`)

Apresentar os oito serviços da DataBIT Sistemas e gerar contato por WhatsApp (79) 98156-6286 ou e-mail alissonmoraesdev@gmail.com. Sucesso é o visitante enviar uma mensagem já com o que precisa. Não trata de assunto fiscal.

## Positioning

### Apresentação (`index.html`)

Em vez de só explicar a legislação, a apresentação simula o caso real (ordem, venda, NF-e no ato, fatura por órgão) e termina em um checklist de implantação que vira PDF e resumo imprimível.

### Landing page (`landing.html`)

Um só parceiro para o software na nuvem e para a infraestrutura e a automação no endereço do cliente.

## Operating Context

### Apresentação (`index.html`)

Reunião presencial com projetor, em tela cheia, com o consultor navegando por teclado ou swipe. O checklist da etapa 6 é preenchido durante a reunião e exportado em PDF ou impresso.

### Landing page (`landing.html`)

Página pública prevista para databitsistemas.com.br. O visitante filtra serviços, vê cenários, monta um escopo e envia por WhatsApp ou e-mail.

## Capabilities and Constraints

### Apresentação (`index.html`)

- Sete etapas: capa, comparativo, simulador por segmento, operação em 3 momentos, venda avulsa, encerramento (5 NF-es em 1 fatura), checklist. Segmentos: órgãos públicos, construção, distribuidora, autopeças e frota.
- Progresso do checklist salvo no navegador (localStorage); exportação em PDF (jsPDF) e impressão do resumo.
- Build estático, sem backend; deve funcionar hospedado em qualquer servidor e offline após carregado.
- Funciona em tablet e celular, com navegação por swipe, além de desktop e projetor.
- Terminologia fiscal brasileira deve ser preservada: NFC-e, NF-e modelo 55, ordem de fornecimento (no combustível, ordem de abastecimento), fatura, empenho, Ajuste SINIEF. Comanda e romaneio não fazem parte do fluxo.
- Idioma: português do Brasil.

### Landing page (`landing.html`)

- Serviços: sistemas e plataformas; aplicativos web e mobile; APIs e integrações; infraestrutura de TI e redes; consultoria em TI; automação comercial; automação residencial; segurança eletrônica (CFTV e controle de acesso).
- Sem backend: o formulário monta a mensagem e não armazena contatos.
- Arquiteto de Soluções: pré-diagnóstico por palavras-chave no navegador (`src/landing/motor.ts`), sem prazos nem preços; deve se identificar como sugestão automática.
- `utm_source` e `utm_campaign` ficam na sessão do navegador e vão ao fim das mensagens de WhatsApp e e-mail.
- Build próprio: `npm run build:landing`.
- Fontes hospedadas no próprio site.
- Não confirmados, portanto não prometer: prazos, SLA, atendimento 24 horas, preços.

## Brand Commitments

### Apresentação (`index.html`)

DataBIT Sistemas (databitsistemas.com.br) é a marca que assina o material; o consultor e o contato são reais (Alisson Moraes). Emitente, clientes, CNPJs, contatos e vendas de exemplo são fictícios e ficam em `src/data/content.ts`.

### Landing page (`landing.html`)

DataBIT Sistemas (databitsistemas.com.br), Aracaju/SE, atendimento em todo o Brasil, em português e inglês. Tom direto e técnico, sem superlativos que não se possam comprovar.

## Evidence on Hand

### Apresentação (`index.html`)

Conteúdo e dados de exemplo em `src/data/content.ts`. Não há depoimentos, clientes reais nem métricas; nada disso deve ser inventado.

### Landing page (`landing.html`)

Não há clientes citáveis, depoimentos nem métricas. A seção de cenários é ilustrativa e deve continuar identificada assim. `index.code.md` é referência visual de terceiros: não copiar conteúdo.

## Product Principles

### Apresentação (`index.html`)

- A regra fiscal vem primeiro: clareza e exatidão acima de ornamento.
- Mostrar o fluxo real, com dados de exemplo plausíveis, em vez de descrevê-lo em abstrato.
- Legível à distância: pensado para projetor e para quem conduz a reunião sem olhar a tela.
- Termina em ação: o checklist deve produzir um artefato que o cliente leva embora.

### Landing page (`landing.html`)

- Entregável concreto antes de adjetivo.
- Todo caminho termina em WhatsApp ou e-mail com o contexto preenchido.
- Nada inventado: sem cliente, número ou garantia sem comprovação.

## Accessibility & Inclusion

### Apresentação (`index.html`)

Tema claro, para salas iluminadas, projetor, tablet e celular. Texto legível à distância em projeção, contraste mínimo WCAG AA, navegação completa por teclado e respeito a `prefers-reduced-motion`.

### Landing page (`landing.html`)

Tema claro, de 320px a 4K, contraste WCAG AA, alvos de toque de 44px, teclado e `prefers-reduced-motion`.
