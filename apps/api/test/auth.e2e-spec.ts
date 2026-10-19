import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureCors } from '../src/cors.js';
import { setupSwagger } from '../src/swagger.js';
import { UsersRepository } from '../src/users/users.repository.js';

const userInput = {
  name: ' Ana Silva ',
  email: ' Ana@Example.com ',
  password: 'senha-segura',
};

describe('User authentication (e2e)', () => {
  let app: INestApplication<App>;
  let pool: Pool;

  async function createApp(): Promise<INestApplication<App>> {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const instance = module.createNestApplication<App>();
    configureCors(instance);
    setupSwagger(instance);
    await instance.init();
    return instance;
  }

  beforeAll(async () => {
    const databaseUrl = process.env.DATABASE_URL ?? '';
    if (!new URL(databaseUrl).pathname.endsWith('_test')) {
      throw new Error('E2E tests require a dedicated _test database');
    }
    pool = new Pool({ connectionString: databaseUrl });
    await migrate(drizzle({ client: pool }), {
      migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)),
    });
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE TABLE users CASCADE');
    app = await createApp();
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await pool.end();
  });

  it('registers, logs in, and returns the current user without a password', async () => {
    const created = await request(app.getHttpServer())
      .post('/users')
      .send(userInput)
      .expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      name: 'Ana Silva',
      email: 'ana@example.com',
    });

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ANA@example.com', password: userInput.password })
      .expect(200);
    expect(login.body).toEqual({ access_token: expect.any(String) });

    const profile = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.access_token}`)
      .expect(200);
    expect(profile.body).toEqual(created.body);
  });

  it('rejects invalid registration data and extra properties', async () => {
    for (const invalid of [
      { ...userInput, name: '  ' },
      { ...userInput, email: 'invalid' },
      { ...userInput, password: 'short' },
      { ...userInput, rememberMe: true },
    ]) {
      const response = await request(app.getHttpServer())
        .post('/users')
        .send(invalid)
        .expect(400);
      expect(response.body).toMatchObject({
        statusCode: 400,
        error: 'Bad Request',
      });
      expect(response.body.message).toEqual(
        expect.arrayContaining([expect.any(String)]),
      );
    }
  });

  it('returns 409 for an existing email regardless of case', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send(userInput)
      .expect(201);
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({ ...userInput, email: 'ana@example.com' })
      .expect(409);
    expect(response.body).toMatchObject({ statusCode: 409, error: 'Conflict' });
  });

  it('allows only one of two concurrent registrations with the same email', async () => {
    const responses = await Promise.all([
      request(app.getHttpServer()).post('/users').send(userInput),
      request(app.getHttpServer())
        .post('/users')
        .send({ ...userInput, email: 'ana@example.com' }),
    ]);
    expect(
      responses.map((response) => response.status).sort((a, b) => a - b),
    ).toEqual([201, 409]);
  });

  it('keeps the user available after the API instance restarts', async () => {
    const created = await request(app.getHttpServer())
      .post('/users')
      .send(userInput)
      .expect(201);
    await app.close();
    app = await createApp();

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: userInput.password })
      .expect(200);
    const profile = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.access_token}`)
      .expect(200);
    expect(profile.body).toEqual(created.body);
  });

  it('returns a server error when the user lookup fails', async () => {
    const created = await request(app.getHttpServer())
      .post('/users')
      .send(userInput)
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: created.body.email, password: userInput.password })
      .expect(200);
    vi.spyOn(app.get(UsersRepository), 'findById').mockRejectedValueOnce(
      new Error('Database unavailable'),
    );

    const response = await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.access_token}`)
      .expect(500);
    expect(response.body).toEqual({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Internal server error',
    });
  });

  it('validates login input and rejects bad credentials', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send(userInput)
      .expect(201);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'invalid', password: '' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ana@example.com', password: 'senha-errada' })
      .expect(401);
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'missing@example.com', password: 'senha-segura' })
      .expect(401);
    expect(response.body).toMatchObject({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid credentials',
    });
  });

  it('rejects missing, invalid, expired, and orphaned tokens', async () => {
    const jwtService = app.get(JwtService);
    const expired = await jwtService.signAsync(
      { sub: 'missing' },
      { expiresIn: -1 },
    );
    const orphaned = await jwtService.signAsync({ sub: 'missing' });

    for (const authorization of [
      undefined,
      'Bearer invalid-token',
      `Bearer ${expired}`,
      `Bearer ${orphaned}`,
    ]) {
      const call = request(app.getHttpServer()).get('/users/me');
      const response = await (
        authorization ? call.set('Authorization', authorization) : call
      ).expect(401);
      expect(response.body).toMatchObject({
        statusCode: 401,
        error: 'Unauthorized',
      });
    }
  });

  it('documents the three operations, inputs, outputs, errors, and bearer auth', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    const document = response.body;
    expect(Object.keys(document.paths)).toEqual(
      expect.arrayContaining(['/users', '/auth/login', '/users/me']),
    );
    expect(
      document.paths['/users'].post.requestBody.content['application/json']
        .schema,
    ).toBeDefined();
    expect(document.paths['/users'].post.responses).toHaveProperty('201');
    expect(document.paths['/users'].post.responses).toHaveProperty('400');
    expect(document.paths['/users'].post.responses).toHaveProperty('409');
    expect(document.paths['/auth/login'].post.responses).toHaveProperty('200');
    expect(document.paths['/auth/login'].post.responses).toHaveProperty('401');
    expect(document.paths['/users/me'].get.responses).toHaveProperty('200');
    expect(document.paths['/users/me'].get.responses).toHaveProperty('401');
    expect(document.paths['/users/me'].get.security).toEqual([{ bearer: [] }]);
    expect(document.components.schemas.CreateUserDto.properties).toHaveProperty(
      'password',
    );
    expect(
      document.components.schemas.UserResponseDto.properties,
    ).not.toHaveProperty('password');
    await request(app.getHttpServer()).get('/docs').expect(200);
    await request(app.getHttpServer()).get('/').expect(404);
  });

  it('allows browser requests from the configured frontend origin', async () => {
    const origin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
    await request(app.getHttpServer())
      .options('/auth/login')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type')
      .expect(204)
      .expect('Access-Control-Allow-Origin', origin);
  });
});
