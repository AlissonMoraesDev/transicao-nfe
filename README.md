# NF-e 55 e faturamento B2B · DataBIT Sistemas (14/12/2026)

Apresentação executiva interativa (React + Vite + TypeScript + Tailwind + Framer Motion) sobre o fim da NF-e que referencia NFC-e (Ajustes SINIEF 32/2025 e 29/2026).

## Rodar
```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera /dist (estático, pode ser hospedado em qualquer servidor)
```

## Navegação
- `←` / `→`, `PageUp` / `PageDown`, `Home` / `End`, teclas `1`–`7`, swipe em tablets
- **Modo Apresentação Tela Cheia:** botão no topo, no Dock ou tecla `F` (Esc para sair).
  Usa a Fullscreen API; se o navegador bloquear (iframe/iOS), ativa um modo imersivo.
  Dock e cursor somem após ~3 s sem movimento; tipografia escala para projetor.

## Baixar o plano (etapa 6)
- **Baixar plano em PDF:** gera um PDF A4 vetorial (jsPDF, carregado sob demanda) com status, responsáveis, orientações e campos de assinatura.
- **Ver resumo do plano → Imprimir:** usa `@media print` (só o resumo é impresso).

## Personalizar
Dados da DataBIT e do consultor, emitente, clientes e vendas de exemplo e itens do checklist: `src/data/content.ts`.
