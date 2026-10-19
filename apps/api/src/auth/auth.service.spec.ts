import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const jwtService = new JwtService({
    secret: 'test-only-jwt-secret',
    signOptions: { expiresIn: '1h' },
  });
  const user = {
    id: 'd9f72aca-66d5-41f8-9c16-6dd74a3aa06d',
    name: 'Ana',
    email: 'ana@example.com',
  };
  let usersService: Pick<UsersService, 'validateCredentials'>;
  let authService: AuthService;

  beforeEach(() => {
    usersService = { validateCredentials: vi.fn().mockResolvedValue(user) };
    authService = new AuthService(usersService as UsersService, jwtService);
  });

  it('issues a JWT containing only the user id as subject', async () => {
    const response = await authService.login({
      email: 'ANA@example.com',
      password: 'senha-segura',
    });
    const payload = await jwtService.verifyAsync<Record<string, unknown>>(
      response.access_token,
    );

    expect(Object.keys(response)).toEqual(['access_token']);
    expect(payload.sub).toBe(user.id);
    expect(payload.email).toBeUndefined();
    expect(payload.password).toBeUndefined();
    expect(Number(payload.exp) - Number(payload.iat)).toBe(3600);
  });

  it('rejects unknown email and incorrect password with the same status', async () => {
    vi.mocked(usersService.validateCredentials).mockResolvedValue(null);
    await expect(
      authService.login({
        email: 'outro@example.com',
        password: 'senha-segura',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      authService.login({ email: 'ana@example.com', password: 'senha-errada' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
