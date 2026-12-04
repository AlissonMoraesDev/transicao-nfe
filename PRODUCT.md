# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Consultores da DataBIT Sistemas que conduzem reuniões com empresas de qualquer segmento que vendem a clientes PJ ou órgãos públicos (varejo, material de construção, distribuidoras, autopeças e oficinas, papelarias, supermercados, serviços, postos) e com as equipes de gestão, compras e finanças. A apresentação é projetada em sala e conduzida por teclado ou toque.

## Product Purpose

Guia interativo que explica a vedação, a partir de 14/12/2026, de NF-e de saída que referencie NFC-e (Ajustes SINIEF 32/2025 e 29/2026), a operação anterior e o fluxo novo: pedido ou requisição (controle interno), NF-e modelo 55 na saída de cada venda e fatura de cobrança consolidada por cliente e centro de custo. O Ajuste SINIEF 11/2025 foi revogado (Ajuste SINIEF 12/2026): NFC-e com CNPJ continua permitida. Não propor romaneio sem valor fiscal com NF-e única no fechamento. Sucesso é o cliente sair entendendo a regra, o fluxo e um plano de ação marcado.

## Positioning

Em vez de só explicar a legislação, a apresentação simula o caso real (ordem, venda, NF-e no ato, fatura por órgão) e termina em um checklist de implantação que vira PDF e resumo imprimível.

## Operating Context

Reunião presencial com projetor, em tela cheia, com o consultor navegando por teclado ou swipe. O checklist da etapa 6 é preenchido durante a reunião e exportado em PDF ou impresso.

## Capabilities and Constraints

- Sete etapas: capa, comparativo, simulador por segmento, operação em 3 momentos, venda avulsa, encerramento (5 NF-es em 1 fatura), checklist. Segmentos: órgãos públicos, construção, distribuidora, autopeças e frota.
- Progresso do checklist salvo no navegador (localStorage); exportação em PDF (jsPDF) e impressão do resumo.
- Build estático, sem backend; deve funcionar hospedado em qualquer servidor e offline após carregado.
- Funciona em tablet e celular, com navegação por swipe, além de desktop e projetor.
- Terminologia fiscal brasileira deve ser preservada: NFC-e, NF-e modelo 55, ordem de fornecimento (no combustível, ordem de abastecimento), fatura, empenho, Ajuste SINIEF. Comanda e romaneio não fazem parte do fluxo.
- Idioma: português do Brasil.

## Brand Commitments

DataBIT Sistemas (databitsistemas.com.br) é a marca que assina o material; o consultor e o contato são reais (Alisson Moraes). Emitente, clientes, CNPJs, contatos e vendas de exemplo são fictícios e ficam em `src/data/content.ts`.

## Evidence on Hand

Conteúdo e dados de exemplo em `src/data/content.ts`. Não há depoimentos, clientes reais nem métricas; nada disso deve ser inventado.

## Product Principles

- A regra fiscal vem primeiro: clareza e exatidão acima de ornamento.
- Mostrar o fluxo real, com dados de exemplo plausíveis, em vez de descrevê-lo em abstrato.
- Legível à distância: pensado para projetor e para quem conduz a reunião sem olhar a tela.
- Termina em ação: o checklist deve produzir um artefato que o cliente leva embora.

## Accessibility & Inclusion

Tema claro, para salas iluminadas, projetor, tablet e celular. Texto legível à distância em projeção, contraste mínimo WCAG AA, navegação completa por teclado e respeito a `prefers-reduced-motion`.
