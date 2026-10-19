# Code Connect API

API NestJS para cadastro, login e publicações. Os dados são persistidos em PostgreSQL com Drizzle ORM.

## Configuração

Na raiz do repositório, inicie o PostgreSQL com `docker compose up -d postgres`. O serviço usa PostgreSQL 17, expõe a porta `5432` por padrão e guarda os dados no volume nomeado `postgres_data`. `docker compose down` mantém o volume; `docker compose down -v` o remove. O banco separado `code_connect_test` é criado apenas na primeira inicialização de um volume vazio.

Copie `.env.example` para `.env` nesta pasta. O `DATABASE_URL` do exemplo corresponde às credenciais locais padrão do Compose; ajuste-o se configurar `POSTGRES_USER`, `POSTGRES_PASSWORD` ou `POSTGRES_PORT` na raiz. Configure `TEST_DATABASE_URL` para o banco separado de testes. Preencha `JWT_SECRET` com um valor aleatório e privado. Por exemplo, gere um segredo com:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

A API não inicia se `JWT_SECRET` ou `DATABASE_URL` estiver ausente ou vazio. Ainda na raiz, aplique a migração inicial com `pnpm --filter api db:migrate`, então use `pnpm dev:api` para iniciar o servidor em `http://localhost:3000` (ou na porta definida por `PORT`). A documentação interativa fica em `/docs`, e o documento OpenAPI em `/docs-json`.

O frontend usa `http://localhost:3000` como URL padrão da API; defina `VITE_API_URL` no ambiente do Vite para outra URL. A API permite requisições da origem `http://localhost:5173` por padrão; configure `WEB_ORIGIN` na API quando o frontend usar outra origem.

Após alterar o esquema em `src/db/schema.ts`, gere uma migração versionada com `pnpm --filter api db:generate` e aplique-a com `pnpm --filter api db:migrate`. Migrações não são aplicadas automaticamente ao iniciar a API.

Para carregar seis publicações de exemplo, execute `pnpm --filter api db:seed` após as migrações. O comando é idempotente e não roda automaticamente. As imagens enviadas e as imagens do seed ficam em `apps/api/uploads/` por padrão; configure `UPLOAD_DIR` para outro diretório persistente quando necessário. O diretório de uploads não deve ser versionado.

## Escolha do ORM

O [Drizzle ORM](https://orm.drizzle.team/docs/overview) mantém o esquema e as consultas tipados em TypeScript, gera migrações SQL versionadas e se integra ao ciclo de vida do NestJS com [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle). Dispensa entidades adicionais e geração de cliente. Também foram considerados [TypeORM](https://docs.nestjs.com/data/typeorm), com integração madura ao NestJS mas mais configuração de entidades e repositórios, e [Prisma](https://www.prisma.io/docs/guides/v7/frameworks/nestjs), com cliente tipado mas uma etapa adicional de geração e configuração do adaptador PostgreSQL.

## Endpoints

| Método e caminho | Entrada | Resposta |
| --- | --- | --- |
| `POST /users` | `{ "name": "Ana Silva", "email": "ana@example.com", "password": "senha-segura" }` | `201` `{ "id": "...", "name": "Ana Silva", "email": "ana@example.com" }` |
| `POST /auth/login` | `{ "email": "ana@example.com", "password": "senha-segura" }` | `200` `{ "access_token": "..." }` |
| `GET /users/me` | Header `Authorization: Bearer <access_token>` | `200` com `id`, `name` e `email` |
| `GET /users/:id` | Perfil público | `200` com nome, identificador, bio, avatar e total de projetos |
| `GET /posts` | `q`, `tag` repetível, `sort=recent\|popular`, `page`, `pageSize`, `authorId`, `likedBy` | Página `{ items, total, page, pageSize }` |
| `GET /posts/:id` | ID do post | Post público com autor, contadores e estado de curtida quando há sessão |
| `POST /posts` | Bearer; multipart com `title`, `description`, `code` opcional, `tags` como JSON e `thumbnail` opcional | `201` com o post criado |
| `PUT /posts/:id/likes/me` / `DELETE /posts/:id/likes/me` | Bearer | `200` com o post e a contagem atualizada |
| `GET /posts/:id/comments` | ID do post | Comentários com `parentId` para respostas |
| `POST /posts/:id/comments` | Bearer; `{ "body": "...", "parentId": "..." }` (`parentId` opcional) | `201` com o comentário |
| `GET /tags` | — | Tags distintas dos posts |
| `GET /uploads/:filename` | Nome retornado na URL da imagem | Imagem pública |

O email é normalizado para letras minúsculas e não pode ser duplicado. A senha precisa ter ao menos oito caracteres e é armazenada apenas como hash. O token dura uma hora. Login com credenciais incorretas e acesso com token inválido retornam `401`.

A busca em `q` roda no PostgreSQL sobre título, descrição e código, com índice GIN e configuração de português. Tags são filtros adicionais. Publicações podem ter até oito tags, e uploads aceitam JPEG, PNG ou WebP de até 5 MB. Comentários aceitam respostas diretas em um nível.

## Verificação

Na raiz do repositório, execute `pnpm test:api` e `pnpm --filter api test:e2e`. A suíte e2e aplica as migrações no banco `code_connect_test` e limpa os dados entre os casos; ela recusa uma URL cujo nome do banco não termine em `_test`.
