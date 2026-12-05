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

## Landing page institucional

`landing.html` apresenta o portfólio de serviços da DataBIT Sistemas, com código em `src/landing/`. Em desenvolvimento, abra `/landing.html`. O formulário não tem servidor: monta a mensagem para WhatsApp ou e-mail. Contatos em `src/landing/contato.ts`.

Para publicar no domínio, rode `npm run build:landing` e envie o conteúdo de `dist-landing/` para a raiz de databitsistemas.com.br.

## Ferramentas gratuitas

Hub em `/ferramentas/` (busca e favoritos no `localStorage`) e 22 páginas, com código em `src/ferramentas/` (telas em `tools/`, cálculos em `regras.ts`). Textos, SEO, FAQ, hub e sitemap vêm de `scripts/gerar-ferramentas.mjs`: edite o catálogo e rode `npm run ferramentas` (o `build:landing` já roda). A página do Wi-Fi é escrita à mão. Para uma ferramenta nova, crie `tools/<atalho>.tsx` e acrescente-a ao catálogo.

Publique `dist-landing/` na raiz do domínio: os links `/ferramentas/` dependem disso. A busca de CEP consulta viacep.com.br; o resto funciona no navegador.

## Personalizar
Dados da DataBIT e do consultor, emitente, clientes e vendas de exemplo e itens do checklist: `src/data/content.ts`.
