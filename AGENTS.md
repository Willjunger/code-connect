# Repository Guidelines

## Project Structure & Module Organization

This pnpm workspace contains two applications:

- `apps/web/`: React/Vite frontend, with code in `src/`, images in `src/assets/`, and static files in `public/`.
- `apps/api/`: NestJS backend, with code and `*.spec.ts` tests in `src/` and `*.e2e-spec.ts` tests in `test/`.

Follow Atomic Design under `apps/web/src/components/{atoms,molecules,organisms,templates,pages}`. Lower layers must not depend on higher ones. Keep hooks and utilities outside this hierarchy. Do not commit `dist/`, `coverage/`, or `node_modules/`.

## Build, Test, and Development Commands

Run from the repository root:

- `pnpm dev`: run both development servers.
- `pnpm dev:web` / `pnpm dev:api`: run one application in watch mode.
- `pnpm build`: type-check and build both applications.
- `pnpm lint`: lint both workspaces with Oxlint.
- `pnpm test:api`: run API unit tests once.
- `pnpm --filter api test:e2e`: run the API end-to-end suite.

## Coding Style & Naming Conventions

Use TypeScript, two-space indentation, and single quotes. Run `pnpm --filter api format` before submitting API changes. Use `PascalCase` for React components, `camelCase` for functions and variables, and role-based NestJS filenames such as `users.controller.ts`. Preserve `.js` in API relative imports.

Use Tailwind CSS utilities. Prefer design tokens and reusable variants over arbitrary values or duplicated utilities. Reserve global CSS for setup, tokens, and resets.

## API Design

Keep the backend resource-oriented and REST-compliant. Use plural URL nouns (`/users/:id`), standard methods, and accurate status codes. Requests must be stateless. Validate inputs with DTOs, do not expose persistence models, and return consistent JSON errors. Put filtering, sorting, and pagination in query parameters. Avoid verbs in routes; model non-CRUD operations as sub-resources.

## Testing Guidelines

For the API, add focused Vitest unit tests beside changed source and e2e tests covering status codes, response shapes, validation, and failures.

Every frontend component must have a colocated test covering essential behavior, for example `Button.tsx` with `Button.spec.tsx`. Test rendering, primary interactions, and accessibility semantics rather than implementation details. Use Vitest with React Testing Library and expose a root-level test script.

## Commit & Pull Request Guidelines

All commits must follow Conventional Commits: `<type>(<scope>): <description>`. Use `web`, `api`, or `repo` scopes and types such as `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, and `ci`; for example, `feat(web): add profile card`. Mark breaking changes with `!` and a `BREAKING CHANGE:` footer. Pull requests must explain the change, list verification commands, link issues, and include screenshots for visual changes. Ensure build, lint, and relevant tests pass.
