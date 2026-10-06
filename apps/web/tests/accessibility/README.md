# Testes automatizados de acessibilidade

Esta suíte executa o axe-core no Chromium contra as páginas de login e cadastro,
em viewports desktop e mobile. São analisados os critérios automatizáveis das
WCAG 2.0, 2.1 e 2.2 nos níveis A e AA, tanto no estado inicial quanto após a
validação dos formulários.

Na primeira execução, instale o navegador:

```sh
pnpm test:a11y:install
```

Execute a suíte a partir da raiz do repositório:

```sh
pnpm test:a11y
```

O terminal apresenta cada violação com impacto, regra, seletor e orientação. O
relatório HTML fica em `apps/web/playwright-report/a11y`; para abri-lo, execute
`pnpm --filter web test:a11y:report`.

Testes automáticos detectam somente parte dos critérios WCAG. A conformidade AA
também exige uma etapa manual posterior, incluindo navegação por teclado, leitor
de tela, ordem de foco, zoom e avaliação de conteúdo.
