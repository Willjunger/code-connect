import {
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { ConflictException, Injectable } from '@nestjs/common';
import { StoredUser } from '../db/schema.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersRepository } from './users.repository.js';

const scrypt = promisify(scryptCallback);

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(input: CreateUserDto): Promise<UserResponseDto> {
    const id = randomUUID();
    const slug =
      input.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 24) || 'user';
    const email = input.email.trim().toLowerCase();
    const passwordSalt = randomBytes(16).toString('hex');
    const passwordHash = (
      (await scrypt(input.password, passwordSalt, 64)) as Buffer
    ).toString('hex');

    const user = await this.usersRepository.create({
      id,
      name: input.name.trim(),
      email,
      passwordHash,
      passwordSalt,
      handle: `${slug}-${id.replaceAll('-', '').slice(0, 8)}`,
    });
    if (!user) throw new ConflictException('Email already registered');
    return this.toResponse(user);
  }

  async findById(id: string): Promise<UserResponseDto | null> {
    const user = await this.usersRepository.findById(id);
    return user ? this.toResponse(user) : null;
  }

  async findPublicById(id: string) {
    return this.usersRepository.findPublicById(id);
  }

  async validateCredentials(
    email: string,
    password: string,
  ): Promise<UserResponseDto | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.usersRepository.findByEmail(normalizedEmail);
    if (!user) return null;

    const providedHash = (await scrypt(
      password,
      user.passwordSalt,
      64,
    )) as Buffer;
    const storedHash = Buffer.from(user.passwordHash, 'hex');
    if (!timingSafeEqual(providedHash, storedHash)) return null;

    return this.toResponse(user);
  }

  private toResponse(user: StoredUser): UserResponseDto {
    return { id: user.id, name: user.name, email: user.email };
  }
}
