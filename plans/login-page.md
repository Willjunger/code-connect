# Implementação da página de login

## Resumo

Substituir o starter do Vite por uma página de login responsiva, fiel ao layout anexado, usando Atomic Design e mantendo a estrutura reutilizável para uma futura página de cadastro.

A primeira versão terá validação local, estados básicos de formulário e destinos de navegação configuráveis, sem integração real com autenticação.

## Alterações principais

- Criar componentes em `apps/web/src/components/` seguindo Atomic Design:
  - `atoms`: botão, campo de formulário, checkbox, divisor social e ícone social.
  - `molecules`: campo de senha, ações de recuperação, grupo de login social.
  - `organisms`: formulário de autenticação e painel/banner visual.
  - `templates`: layout reutilizável de autenticação com painel de imagem e formulário.
  - `pages`: página `LoginPage`.
- Refatorar `App.tsx` para renderizar a página de login.
- Usar `IMG_1 - Desktop.png` como banner principal e `Github.png`/`Google.png` nos provedores sociais.
- Implementar o visual:
  - fundo escuro com elementos decorativos discretos;
  - card central com duas colunas no desktop;
  - banner à esquerda;
  - formulário à direita;
  - botão verde, tipografia, espaçamentos e cores equivalentes à referência.
- Criar uma configuração de página baseada em propriedades para permitir futuramente:
  - trocar banner;
  - trocar título e textos;
  - alterar campos;
  - alterar links;
  - reutilizar o mesmo template para cadastro.
- Implementar validação local para usuário/e-mail e senha, mensagens acessíveis de erro e estados de foco.
- Implementar responsividade completa:
  - duas colunas no desktop;
  - card vertical em telas intermediárias;
  - banner reduzido ou reorganizado em telas pequenas;
  - formulário sem overflow e com controles adequados para toque.
- Preparar links para recuperação de senha, cadastro e login social usando URLs configuráveis.

## Testes e verificação

- Adicionar configuração de testes frontend caso ainda não exista.
- Criar testes colocados junto aos componentes principais para verificar:
  - renderização dos campos e labels;
  - validação de campos vazios;
  - submissão válida;
  - alternância de visibilidade da senha;
  - estado marcado do “Lembrar-me”;
  - presença e acessibilidade dos links sociais;
  - comportamento responsivo por meio da estrutura renderizada.
- Executar:
  - `pnpm build:web`
  - `pnpm lint:web`
  - testes frontend adicionados.
- Fazer validação visual em viewport desktop e mobile, comparando card, banner, espaçamentos e hierarquia com `Login.png`.

## Premissas

- A API de autenticação não será chamada nesta etapa.
- O submit válido apenas produzirá o callback preparado para futura integração.
- As rotas reais de cadastro, recuperação e OAuth serão configuráveis e terão valores temporários seguros.
- O asset `IMG_1 - Desktop.png` já contém o tratamento visual e o logotipo exibido no rodapé do banner.
- A página de cadastro será implementada posteriormente sobre o mesmo template, sem fazer parte desta entrega.
