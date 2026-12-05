---
name: DataBIT Sistemas
description: Página clara de serviços de software, infraestrutura, automação e segurança.
colors:
  primary: "#2563EB"
  primary-hover: "#1D4ED8"
  whatsapp: "#047857"
  whatsapp-hover: "#065F46"
  accent: "#10B981"
  canvas: "#F8FAFC"
  surface: "#FFFFFF"
  surface-sunken: "#F1F5F9"
  ink: "#0F172A"
  body: "#475569"
  caption: "#5A687D"
  border: "#E2E8F0"
  border-hover: "#93C5FD"
  danger: "#E11D48"
typography:
  display: { fontFamily: "Plus Jakarta Sans, Archivo, system-ui, sans-serif", fontSize: "3.75rem", fontWeight: 800, lineHeight: 1.03, letterSpacing: "-0.035em" }
  headline: { fontFamily: "Plus Jakarta Sans, Archivo, system-ui, sans-serif", fontSize: "3.75rem", fontWeight: 800, lineHeight: 1.03, letterSpacing: "-0.035em" }
  title: { fontFamily: "Plus Jakarta Sans, Archivo, system-ui, sans-serif", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.375 }
  body: { fontFamily: "Archivo, system-ui, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
  label: { fontFamily: "Archivo, system-ui, sans-serif", fontSize: "0.875rem", fontWeight: 600 }
rounded:
  control: "0.75rem"
  card: "1.5rem"
  pill: "9999px"
spacing:
  section: "5rem, 8rem a partir de 1024px"
  card: "1.75rem"
  gap: "1rem"
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.surface}", rounded: "{rounded.control}" }
  button-whatsapp: { backgroundColor: "{colors.whatsapp}", textColor: "{colors.surface}", rounded: "{rounded.control}" }
  button-whatsapp-hover: { backgroundColor: "{colors.whatsapp-hover}" }
  pill: { rounded: "{rounded.pill}", height: "3.5rem", padding: "0 2rem" }
  card: { backgroundColor: "{colors.surface}", rounded: "{rounded.card}", padding: "{spacing.card}" }
  input: { backgroundColor: "{colors.surface}", textColor: "{colors.ink}", rounded: "{rounded.control}", height: "3rem" }
---

# Design System: DataBIT Sistemas

As regras de ergonomia, estado e superfície valem para o projeto todo. Tipografia e componentes descritos abaixo são os da landing (`src/landing/`); a apresentação (`index.html`) usa `src/index.css`, que a landing também importa como base.

## Overview

**Creative North Star: "O Balcão Técnico"**

Página clara e direta: fundo cinza-gelo, superfícies brancas com borda fina e títulos grandes e densos. A forma serve para o visitante achar o serviço e mandar mensagem.

O azul conduz as ações do site; o verde fica para o WhatsApp e as confirmações. Um único bloco escuro, no fim dos cenários, marca a chamada principal do meio da página.

**Key Characteristics:**
- Tema claro, de 320px a 4K.
- Cartões brancos, borda de 1px e sombra difusa.
- Botões em pílula nas chamadas principais; cantos de 12px nos controles.
- Movimento curto, desligado em movimento reduzido.

## Colors

Neutros frios com dois acentos de função.

### Primary
- **Azul de ação** (#2563EB): botão principal, links e foco.

### Secondary
- **Verde de conversa** (#047857): fundo dos botões de WhatsApp. O verde claro (#10B981) é só acento.

### Neutral
- **Gelo** (#F8FAFC) no fundo, **branco** nas superfícies, **tinta** (#0F172A) nos títulos, **grafite** (#475569) no texto, **legenda** (#5A687D) e **linha** (#E2E8F0).

**O Verde Fala WhatsApp.** Verde é reservado a WhatsApp e confirmação.

**Cores por área.** Software em azul, infraestrutura em âmbar, ambientes em verde: ícone, marcador e etiquetas. Links e ações continuam azuis.

## Typography

**Duas famílias, hospedadas no projeto, com `font-display: swap`.** Archivo (variável, 100 a 900) no corpo e em toda a apresentação. Plus Jakarta Sans (variável, 200 a 800) só nos títulos `h1` a `h4` da landing, com o arquivo latino pré-carregado. JetBrains Mono fica só nos dados de documentos da apresentação.

### Hierarchy
- **Display** (800, 1.875rem a 3.75rem): título da capa, em tinta sólida; 800, `-0.035em`, altura 1,03.
- **Headline** (800, 2.25rem a 3.75rem, `-0.035em`, altura 1,03): títulos de seção, equilibrados entre linhas.
- **Numeral** (800, 4.5rem a 6rem, `tabular-nums`): 01 a 04 do método, decorativos.
- **Title** (700, 1.25rem): cartões e passos.
- **Body** (400, 1rem): parágrafos até cerca de 65 caracteres.
- **Label** (600, 0.875rem): botões, filtros e rótulos.

**O Título Azul e Tinta.** Em títulos de seção, a primeira expressão vai em azul (#1D4ED8) e o restante em tinta.

## Layout

**Ergonomia de toque.** Valem para `index.html` e `landing.html`:

- Alvos de toque de pelo menos 44×44px.
- Pelo menos 8px entre botões e entre chips.
- Alturas de tela cheia em `100dvh`.
- Elementos fixos somam `env(safe-area-inset-*)`; a página declara `viewport-fit=cover`.
- Campos com texto de 16px (`text-base`), para o Safari do iOS não ampliar a tela.

Contêiner de 80rem com margens de 1rem, 1.5rem e 2rem. Seções com 5rem de respiro vertical, 8rem a partir de 1024px. Grades de uma coluna no celular e de duas a quatro no computador.

**Bento de serviços.** 1 coluna, 6 a partir de 768px e 12 a partir de 1024px. Em cada área: um destaque (8 de 12) com mini-diagrama, um compacto (4 de 12) e, quando há um terceiro serviço, uma faixa inteira. Em ambientes, o segundo ocupa 4 de 12. O menu completo aparece a partir de 1280px; abaixo disso, menu recolhido. No celular, os detalhes dos cenários ficam recolhidos e os cartões de serviço ficam compactos, com ícone ao lado do título e 1.25rem de respiro.

**Gestalt.** Proximidade: a ação fica junto da escolha que a gera. Semelhança: mesma função, mesma forma e mesmo nome. Figura e fundo: superfície branca com linha fina sobre o gelo.

## Elevation & Depth

Camadas claras: borda de 1px mais sombra difusa. O cabeçalho é branco translúcido com desfoque.

| Nível | Superfície | Uso |
|---|---|---|
| 0 Canvas | `#F8FAFC` | fundo das páginas |
| 1 Elevada | branco com borda slate-200 | cartões, formulário, etapas |
| 2 Sub-região | `#F1F5F9` a 80%, sem sombra | entregas dos cenários, resumo do escopo, trilhos de filtro |
| 3 Flutuante | branco a 90% com desfoque | barra de navegação, dock, menu e modais |

Os quatro níveis são os únicos fundos de superfície, e todo texto sobre eles atende WCAG AA. Exceção: o bloco de chamada escuro dos cenários, na landing. Preenchimentos de cor em botões, chips marcados e selos não contam como superfície.

Sombra no nível 3 (`shadow-xl`) para o que flutua sobre o conteúdo; o cabeçalho da apresentação fica sem sombra forte.

### Shadow Vocabulary
- **Repouso** (`0 1px 2px rgb(15 23 42 / 0.04), 0 4px 20px -4px rgb(15 23 42 / 0.06)`): cartões.
- **Elevado** (`0 2px 4px rgb(15 23 42 / 0.04), 0 20px 40px -12px rgb(15 23 42 / 0.14)`): cartão sob o ponteiro.

**A Sombra Discreta.** Sombra forte só como resposta ao ponteiro ou em elemento flutuante.

## Shapes

Controles com 12px, cartões com 24px, pílulas nas chamadas. Bordas sempre finas.

## Components

### Buttons
- Azul ou verde com texto branco; pílula de 56px nas chamadas. Foco com anel azul sólido; todo elemento clicável reduz a 98% no toque (`active:scale-[0.98]`).
- Desabilitado: fundo cinza com texto grafite, sem transparência.

### Chips
- **Destino Comum:** opção marcada, contagem e item do resumo animam juntos (250ms, `cubic-bezier(0.16, 1, 0.3, 1)`).
- Filtros em trilho de pílulas, selecionado em branco com sombra. Interesses e opções do escopo usam os mesmos oito nomes.
- No celular, com opções marcadas no escopo, um botão de WhatsApp acompanha a lista ao pé da tela, ao lado do flutuante.

### Cards / Containers
- Branco, 24px, borda de linha; sobem 4px sob o ponteiro. Divisões internas por linha.

### Inputs / Fields
- Altura mínima de 48px, texto de 16px, borda cinza.
- Foco: borda azul e halo `ring-4 ring-blue-600/10`. A borda é o indicador; o halo sozinho não basta.
- Validação ancorada logo abaixo do campo, ligada por `aria-describedby`; foco vai ao primeiro erro. Nunca `alert()`.

### Navigation
- Barra flutuante translúcida; no celular, menu com seções, telefone e e-mail. Botão flutuante de WhatsApp some enquanto a capa, o contato ou o rodapé já mostram o WhatsApp.

### Movimento na rolagem
- Linha azul de progresso no topo; a capa recua levemente.
- Títulos revelados linha a linha (`clip-path` e `translate`, 600ms, 80ms entre linhas, `cubic-bezier(0.22, 1, 0.36, 1)`); continuam um único título para leitores de tela.
- Os numerais do método têm parallax leve (de 28px a -12px).
- Cenários empilham em camadas no computador (a partir de 1024×780px).
- No método, uma linha se desenha e acende cada etapa.
- Com movimento reduzido, tudo aparece no estado final.

### Formulário
- Duas etapas com barra de progresso: contato (objetivo, nome, e-mail, WhatsApp) e projeto (local, soluções, descrição). Voltar preserva os dados.

### Logotipos
- Somente de tecnologias usadas, vindos do pacote simple-icons. Nunca marcas de clientes sem autorização.

### Arquiteto de Soluções
- Cartão branco de 16px de canto; campo de texto, exemplos em pílula azul, barra de análise de 800ms.
- Resultado: soluções em fichas escuras, três fases em sub-região, tecnologias em etiquetas azuis e WhatsApp como ação principal.

### Mini-diagramas
- API: requisição e resposta de exemplo, com reenvio. Rede: dois links com simulação de queda (SVG 320×120). Casa: três interruptores `role="switch"`.
- Sempre rotulados "Exemplo ilustrativo", sem número de disponibilidade ou desempenho.

### Ponteiro
- **Holofote:** brilho azul a 8% que segue o cursor nos cartões de serviço e de cenário; borda vai a #93C5FD.
- **Ímã:** chamadas de WhatsApp principais deslocam até 6px, voltam em `cubic-bezier(0.22, 1, 0.36, 1)` e reduzem a 97% no clique.
- Os dois só com `(hover: hover) and (pointer: fine)` e sem movimento reduzido (`src/landing/ponteiro.ts`, um ouvinte e `requestAnimationFrame`).

### Ferramentas gratuitas
- Texto em HTML estático, gerado de `scripts/gerar-ferramentas.mjs`; o React monta cabeçalho, ferramenta e rodapé. Peças comuns em `src/ferramentas/ui.tsx` (campos, bancada formulário/resultado, alerta âmbar, QR, impressão).
- Hub com busca (`/`, Ctrl+K, Esc), filtros por categoria em trilho, estrela de 44px em cada cartão (âmbar quando marcada), bloco "Meus Favoritos" no topo e atalhos por `#`. Cada página: selo de privacidade, boas práticas, convite contextual (WhatsApp e e-mail) e perguntas frequentes.
- Formulário e prévia lado a lado a partir de 1024px; a prévia fica fixa. Selo de privacidade em verde claro no topo do formulário.
- Placa: faixa na cor primária e fundo na cor escolhida (texto branco ou tinta, o de maior contraste). QR sempre sobre branco, preto por padrão; cor primária opcional com aviso abaixo de 4,5:1. Logo no topo e/ou no meio do QR (correção de erro H, até 20% da largura do código).
- Formatos: 10 × 15, A5, A4 e QR solto transparente. O mesmo desenho gera prévia, PNG (300 dpi) e PDF.
- "Testar Leitura" decodifica a imagem gerada e mostra o conteúdo com a senha oculta.
- Sem dados válidos, a prévia não mostra QR.

### Faixa de tecnologias
- Duas fileiras em sentidos opostos, com botão de pausa; param fora da tela.
- Bordas dissolvidas por máscara (opaco de 12% a 88%), com `-webkit-mask-image`.

## Do's and Don'ts

### Do:
- **Do** manter alvos de toque com pelo menos 44px.
- **Do** usar contraste WCAG AA; texto branco sobre verde só em #047857.
- **Do** identificar os cenários como ilustrativos.
- **Do** oferecer WhatsApp ou e-mail com a mensagem já preenchida.

### Don't:
- **Don't** publicar números, clientes, depoimentos ou prazos não comprovados.
- **Don't** colocar cartão dentro de cartão; separar com linha de 1px.
- **Don't** usar #10B981 como fundo de botão com texto branco.
- **Don't** animar sem alternativa para movimento reduzido.
