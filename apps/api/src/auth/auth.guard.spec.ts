import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { AuthGuard } from './auth.guard.js';

describe('AuthGuard', () => {
  const jwtService = new JwtService({ secret: 'test-only-jwt-secret' });
  const user = {
    id: 'd9f72aca-66d5-41f8-9c16-6dd74a3aa06d',
    name: 'Ana',
    email: 'ana@example.com',
  };
  let usersService: Pick<UsersService, 'findById'>;
  let guard: AuthGuard;

  beforeEach(() => {
    usersService = { findById: vi.fn().mockResolvedValue(user) };
    guard = new AuthGuard(jwtService, usersService as UsersService);
  });

  function context(authorization?: string) {
    const request = { headers: { authorization } };
    const executionContext = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
    return { request, executionContext };
  }

  it('loads the current user from a valid bearer token', async () => {
    const token = await jwtService.signAsync({ sub: user.id });
    const { request, executionContext } = context(`Bearer ${token}`);

    await expect(guard.canActivate(executionContext)).resolves.toBe(true);
    expect(Reflect.get(request, 'user')).toEqual(user);
  });

  it.each([
    ['missing', undefined],
    ['malformed', 'Bearer invalid-token'],
    ['wrong scheme', 'Basic abc'],
  ])('rejects a %s token', async (_label, authorization) => {
    await expect(
      guard.canActivate(context(authorization).executionContext),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects expired tokens and unknown users', async () => {
    const expired = await jwtService.signAsync(
      { sub: user.id },
      { expiresIn: -1 },
    );
    const unknown = await jwtService.signAsync({ sub: user.id });
    vi.mocked(usersService.findById).mockResolvedValue(null);
    await expect(
      guard.canActivate(context(`Bearer ${expired}`).executionContext),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      guard.canActivate(context(`Bearer ${unknown}`).executionContext),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('propagates database failures instead of reporting an invalid token', async () => {
    const token = await jwtService.signAsync({ sub: user.id });
    const databaseError = new Error('Database unavailable');
    vi.mocked(usersService.findById).mockRejectedValue(databaseError);
    await expect(
      guard.canActivate(context(`Bearer ${token}`).executionContext),
    ).rejects.toBe(databaseError);
  });
});
