import { InjectDrizzle } from '@nestjs/drizzle';
import { Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NewUser, StoredUser, users } from '../db/schema.js';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}

  async create(user: NewUser): Promise<StoredUser | null> {
    const [created] = await this.db
      .insert(users)
      .values(user)
      .onConflictDoNothing({ target: users.email })
      .returning();
    return created ?? null;
  }

  async findById(id: string): Promise<StoredUser | null> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user ?? null;
  }

  async findByEmail(email: string): Promise<StoredUser | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user ?? null;
  }

  async findPublicById(id: string) {
    const result = await this.db.execute(sql`
      SELECT u.id, u.name, u.handle, u.bio, u.avatar_url AS "avatarUrl",
        (SELECT count(*)::int FROM posts p WHERE p.author_id = u.id) AS "postCount"
      FROM users u WHERE u.id = ${id}::uuid
    `);
    return result.rows[0] ?? null;
  }
}
