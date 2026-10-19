import { randomBytes } from 'node:crypto';
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { comments, postLikes, posts, users } from './schema.js';

config({ path: resolve(process.cwd(), '.env'), quiet: true });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL must be configured');
const pool = new Pool({ connectionString: databaseUrl });
const db = drizzle({ client: pool });

const authors = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Júlio Oliveira',
    handle: 'julio',
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    name: 'Márcia Silva',
    handle: 'marcia',
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    name: 'Gabriel Luz',
    handle: 'gabriel_luz',
  },
];

const entries = [
  [
    'Interfaces acessíveis com React',
    'Uma coleção de componentes com foco em navegação por teclado, semântica e contraste.',
    ['Front-end', 'React', 'Acessibilidade'],
  ],
  [
    'Dashboard para criadores',
    'Um painel de controle com notificações, perfil e indicadores em tempo real.',
    ['Front-end', 'UI'],
  ],
  [
    'Kit de botões para jogos',
    'Explore estados, ícones e estilos de botões em uma interface divertida.',
    ['Design', 'UI'],
  ],
  [
    'Experiência mobile para serviços',
    'Protótipo responsivo pensado para navegação rápida em telas pequenas.',
    ['Mobile', 'UI'],
  ],
  [
    'Controles de áudio interativos',
    'Componentes para visualizar e ajustar parâmetros de som com precisão.',
    ['Front-end', 'Áudio'],
  ],
  [
    'Painel de configurações',
    'Uma interface de administração com controles reutilizáveis e acessíveis.',
    ['Front-end', 'Acessibilidade'],
  ],
] as const;

async function main() {
  const uploadDir = resolve(
    process.env.UPLOAD_DIR || resolve(process.cwd(), 'uploads'),
  );
  await mkdir(uploadDir, { recursive: true });
  for (let i = 1; i <= 6; i++)
    await copyFile(
      resolve(process.cwd(), 'seed-assets', `post-${i}.png`),
      resolve(uploadDir, `seed-post-${i}.png`),
    );
  await copyFile(
    resolve(process.cwd(), 'seed-assets', 'avatar-julio.png'),
    resolve(uploadDir, 'seed-avatar-julio.png'),
  );

  for (const author of authors) {
    await db
      .insert(users)
      .values({
        ...author,
        email: `${author.handle}@seed.codeconnect.invalid`,
        passwordHash: randomBytes(64).toString('hex'),
        passwordSalt: randomBytes(16).toString('hex'),
        bio: 'Compartilhando projetos e aprendizados com a comunidade Code Connect.',
        avatarUrl:
          author.handle === 'julio' ? '/uploads/seed-avatar-julio.png' : null,
      })
      .onConflictDoNothing();
  }

  for (let i = 0; i < entries.length; i++) {
    const [title, description, tags] = entries[i];
    await db
      .insert(posts)
      .values({
        id: `20000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
        authorId: authors[i % authors.length].id,
        title,
        description,
        tags: [...tags],
        code:
          i === 0 ? 'const greet = (name: string) => `Olá, ${name}!`;' : null,
        thumbnailPath: `seed-post-${i + 1}.png`,
        createdAt: new Date(Date.now() - i * 86400000),
      })
      .onConflictDoNothing();
  }

  const postId = '20000000-0000-4000-8000-000000000001';
  const seededComments = [
    {
      id: '30000000-0000-4000-8000-000000000001',
      authorId: authors[1].id,
      body: 'Achei muito bom seu código, @julio, parabéns!',
      parentId: null,
    },
    {
      id: '30000000-0000-4000-8000-000000000002',
      authorId: authors[2].id,
      body: 'Quanto tempo você levou para finalizar esse projeto?',
      parentId: null,
    },
    {
      id: '30000000-0000-4000-8000-000000000003',
      authorId: authors[0].id,
      body: 'Até que foi rápido, uns 3 dias!',
      parentId: '30000000-0000-4000-8000-000000000002',
    },
  ];
  for (const comment of seededComments)
    await db
      .insert(comments)
      .values({ ...comment, postId })
      .onConflictDoNothing();
  for (let i = 0; i < entries.length; i++) {
    for (let j = 0; j < (i % 3) + 1; j++)
      await db
        .insert(postLikes)
        .values({
          postId: `20000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
          userId: authors[j].id,
        })
        .onConflictDoNothing();
  }
  console.log('Seed complete: six posts and sample interactions');
}

try {
  await main();
} finally {
  await pool.end();
}
