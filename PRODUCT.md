# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Consultores fiscais e de automação comercial que conduzem reuniões presenciais com dois públicos: donos e gerentes de postos de combustível (com loja e troca de óleo), e gestores de clientes PJ e prefeituras que compram com CNPJ combustível e mercadorias. A apresentação é projetada em sala, e o consultor a conduz com teclado ou swipe.

## Product Purpose

Guia interativo que explica a vedação, a partir de 14/12/2026, de NF-e de saída que referencie NFC-e (Ajustes SINIEF 32/2025 e 29/2026) como a operação era feita (NFC-e por venda e NF-e de fechamento) e o fluxo novo, válido para qualquer venda de mercadoria e não só abastecimento: ordem de fornecimento do órgão, NF-e modelo 55 no ato e fatura de cobrança por órgão. O Ajuste SINIEF 11/2025 foi revogado (Ajuste SINIEF 12/2026): NFC-e com CNPJ continua permitida. Não usar comanda nem romaneio. Sucesso é o cliente sair da reunião entendendo a regra, o fluxo e um plano de ação marcado.

## Positioning

Em vez de só explicar a legislação, a apresentação simula o caso real (ordem, venda, NF-e no ato, fatura por órgão) e termina em um checklist de implantação que vira PDF e resumo imprimível.

## Operating Context

Reunião presencial com projetor, em tela cheia, com o consultor navegando por teclado ou swipe. O checklist da etapa 6 é preenchido durante a reunião e exportado em PDF ou impresso.

## Capabilities and Constraints

- Seis etapas: capa, comparativo antes/depois, simulador por órgão, fluxo em 3 passos, organização das ordens, checklist.
- Progresso do checklist salvo no navegador (localStorage); exportação em PDF (jsPDF) e impressão do resumo.
- Build estático, sem backend; deve funcionar hospedado em qualquer servidor e offline após carregado.
- Funciona em tablet e celular, com navegação por swipe, além de desktop e projetor.
- Terminologia fiscal brasileira deve ser preservada: NFC-e, NF-e modelo 55, ordem de fornecimento (no combustível, ordem de abastecimento), fatura, empenho, Ajuste SINIEF. Comanda e romaneio não fazem parte do fluxo.
- Idioma: português do Brasil.

## Brand Commitments

O consultor e o contato são reais (Alisson Moraes, que assina sem nome de empresa). Os dados do posto (Auto Posto Litoral Ltda), da prefeitura (Vale Verde) e os CNPJs, contatos, veículos e vendas são fictícios e servem de exemplo. O consultor os edita em `src/data/content.ts`. Nenhum desses nomes é compromisso de marca.

## Evidence on Hand

Conteúdo e dados de exemplo em `src/data/content.ts`. Não há depoimentos, clientes reais nem métricas; nada disso deve ser inventado.

## Product Principles

- A regra fiscal vem primeiro: clareza e exatidão acima de ornamento.
- Mostrar o fluxo real, com dados de exemplo plausíveis, em vez de descrevê-lo em abstrato.
- Legível à distância: pensado para projetor e para quem conduz a reunião sem olhar a tela.
- Termina em ação: o checklist deve produzir um artefato que o cliente leva embora.

## Accessibility & Inclusion

Texto legível à distância em projeção, contraste mínimo WCAG AA, navegação completa por teclado e respeito a `prefers-reduced-motion`.
