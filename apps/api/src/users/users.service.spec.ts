import { ConflictException } from '@nestjs/common';
import { NewUser, StoredUser } from '../db/schema.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

const input = {
  name: ' Ana Silva ',
  email: ' Ana@Example.com ',
  password: 'senha-segura',
};

describe('UsersService', () => {
  let service: UsersService;
  let stored: StoredUser | null;

  beforeEach(() => {
    stored = null;
    const repository = {
      create: vi.fn(async (user: NewUser) => {
        if (stored?.email === user.email) return null;
        stored = user as StoredUser;
        return stored;
      }),
      findById: vi.fn(async (id: string) =>
        stored?.id === id ? stored : null,
      ),
      findByEmail: vi.fn(async (email: string) =>
        stored?.email === email ? stored : null,
      ),
    };
    service = new UsersService(repository as unknown as UsersRepository);
  });

  it('creates a user with normalized public data and a password hash', async () => {
    const user = await service.create(input);
    expect(user).toEqual({
      id: expect.any(String),
      name: 'Ana Silva',
      email: 'ana@example.com',
    });
    expect(await service.findById(user.id)).toEqual(user);
    expect(stored?.passwordHash).not.toBe(input.password);
    expect(stored?.passwordHash).toMatch(/^[0-9a-f]{128}$/);
    expect(stored?.passwordSalt).toMatch(/^[0-9a-f]{32}$/);
    expect(
      await service.validateCredentials('ANA@example.com', input.password),
    ).toEqual(user);
    expect(
      await service.validateCredentials('ana@example.com', 'senha-errada'),
    ).toBeNull();
  });

  it('rejects duplicate emails regardless of case', async () => {
    await service.create(input);
    await expect(
      service.create({ ...input, email: 'ana@example.com' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns null for unknown users and email addresses', async () => {
    expect(
      await service.findById('d9f72aca-66d5-41f8-9c16-6dd74a3aa06d'),
    ).toBeNull();
    expect(
      await service.validateCredentials('missing@example.com', input.password),
    ).toBeNull();
  });
});
