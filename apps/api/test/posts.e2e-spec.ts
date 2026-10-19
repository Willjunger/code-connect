import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Pool } from 'pg';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Posts (e2e)', () => {
  let app: INestApplication<App>;
  let pool: Pool;
  let uploadDir: string;
  let token: string;

  beforeAll(async () => {
    const url = process.env.DATABASE_URL ?? '';
    if (!new URL(url).pathname.endsWith('_test'))
      throw new Error('E2E tests require a _test database');
    uploadDir = await mkdtemp(join(tmpdir(), 'code-connect-uploads-'));
    process.env.UPLOAD_DIR = uploadDir;
    pool = new Pool({ connectionString: url });
    await migrate(drizzle({ client: pool }), {
      migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)),
    });
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE users CASCADE');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<App>();
    await app.init();
    await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Ana', email: 'ana@example.com', password: 'senha-segura' })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'senha-segura' })
      .expect(200);
    token = login.body.access_token;
  });

  afterEach(async () => {
    await app.close();
  });
  afterAll(async () => {
    await pool.end();
    await rm(uploadDir, { recursive: true, force: true });
  });

  function createPost(title = 'React acessível') {
    return request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .field('title', title)
      .field('description', 'Um projeto para a comunidade')
      .field('code', 'const x = 1')
      .field('tags', JSON.stringify(['React', 'Acessibilidade']))
      .attach(
        'thumbnail',
        Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'),
        { filename: 'thumb.png', contentType: 'image/png' },
      );
  }

  it('allows public reading and server side search, while protecting writes', async () => {
    await request(app.getHttpServer()).get('/posts').expect(200);
    await request(app.getHttpServer()).post('/posts').send({}).expect(401);
    const created = await createPost().expect(201);
    expect(created.body).toMatchObject({
      title: 'React acessível',
      tags: ['React', 'Acessibilidade'],
      likeCount: 0,
    });
    const id = created.body.id;
    await request(app.getHttpServer()).get(`/posts/${id}`).expect(200);
    await request(app.getHttpServer())
      .get(created.body.thumbnailUrl)
      .expect(200)
      .expect('Content-Type', /image\/png/);
    const found = await request(app.getHttpServer())
      .get('/posts')
      .query({ q: 'react', tag: 'React', sort: 'recent', page: 1, pageSize: 1 })
      .expect(200);
    expect(found.body).toMatchObject({ total: 1, page: 1, pageSize: 1 });
    expect(found.body.items[0].id).toBe(id);
    expect(
      (
        await request(app.getHttpServer())
          .get('/posts')
          .query({ q: 'inexistente' })
          .expect(200)
      ).body.total,
    ).toBe(0);
    expect(
      (await request(app.getHttpServer()).get('/tags').expect(200)).body,
    ).toContain('React');
    await request(app.getHttpServer())
      .get('/posts')
      .query({ sort: 'bad' })
      .expect(400);
    await request(app.getHttpServer()).get('/posts/not-a-uuid').expect(400);
  });

  it('uses idempotent likes and one level comment replies', async () => {
    const id = (await createPost().expect(201)).body.id;
    await request(app.getHttpServer()).put(`/posts/${id}/likes/me`).expect(401);
    await request(app.getHttpServer())
      .post(`/posts/${id}/comments`)
      .send({ body: 'Olá' })
      .expect(401);
    await request(app.getHttpServer())
      .put(`/posts/${id}/likes/me`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const liked = await request(app.getHttpServer())
      .put(`/posts/${id}/likes/me`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(liked.body).toMatchObject({ likeCount: 1, likedByMe: true });
    const root = await request(app.getHttpServer())
      .post(`/posts/${id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ body: 'Primeiro!' })
      .expect(201);
    const reply = await request(app.getHttpServer())
      .post(`/posts/${id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ body: 'Obrigado!', parentId: root.body.id })
      .expect(201);
    await request(app.getHttpServer())
      .post(`/posts/${id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ body: 'Outro nível', parentId: reply.body.id })
      .expect(400);
    expect(
      (
        await request(app.getHttpServer())
          .get(`/posts/${id}/comments`)
          .expect(200)
      ).body,
    ).toHaveLength(2);
    const unliked = await request(app.getHttpServer())
      .delete(`/posts/${id}/likes/me`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(unliked.body.likeCount).toBe(0);
  });

  it('validates posts and exposes only public user data', async () => {
    await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .field('title', '')
      .field('description', 'Valid')
      .field('tags', '[]')
      .expect(400);
    await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .field('title', 'Invalid image')
      .field('description', 'Valid')
      .field('tags', '[]')
      .attach('thumbnail', Buffer.from('not an image'), {
        filename: 'thumb.png',
        contentType: 'image/png',
      })
      .expect(400);
    await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .field('title', 'Huge image')
      .field('description', 'Valid')
      .field('tags', '[]')
      .attach('thumbnail', Buffer.alloc(5 * 1024 * 1024 + 1), {
        filename: 'thumb.png',
        contentType: 'image/png',
      })
      .expect(413);
    const id = (await createPost().expect(201)).body.authorId;
    const profile = await request(app.getHttpServer())
      .get(`/users/${id}`)
      .expect(200);
    expect(profile.body).toMatchObject({ name: 'Ana', postCount: 1 });
    expect(profile.body).not.toHaveProperty('email');
    await request(app.getHttpServer())
      .get('/posts/00000000-0000-4000-8000-000000000000')
      .expect(404);
  });
});
