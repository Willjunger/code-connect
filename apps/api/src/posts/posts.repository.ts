import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { sql, eq, and } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { comments, postLikes, posts } from '../db/schema.js';
import type { CreatePostDto } from './dto/create-post.dto.js';
import type { ListPostsDto } from './dto/list-posts.dto.js';

@Injectable()
export class PostsRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  private columns(viewerId?: string): SQL {
    return sql`p.id, p.title, p.description, p.code, p.tags,
      CASE WHEN p.thumbnail_path IS NULL THEN NULL ELSE '/uploads/' || p.thumbnail_path END AS "thumbnailUrl",
      p.created_at AS "createdAt", p.updated_at AS "updatedAt",
      u.id AS "authorId", u.name AS "authorName", u.handle AS "authorHandle", u.avatar_url AS "authorAvatarUrl",
      (SELECT count(*)::int FROM post_likes l WHERE l.post_id = p.id) AS "likeCount",
      (SELECT count(*)::int FROM comments c WHERE c.post_id = p.id) AS "commentCount",
      ${viewerId ? sql`EXISTS (SELECT 1 FROM post_likes mine WHERE mine.post_id = p.id AND mine.user_id = ${viewerId}::uuid)` : sql`false`} AS "likedByMe"`;
  }

  async list(input: ListPostsDto, viewerId?: string) {
    const filters: SQL[] = [sql`true`];
    if (input.q?.trim())
      filters.push(
        sql`to_tsvector('portuguese', coalesce(p.title, '') || ' ' || coalesce(p.description, '') || ' ' || coalesce(p.code, '')) @@ websearch_to_tsquery('portuguese', ${input.q.trim()})`,
      );
    for (const tag of input.tag ?? [])
      filters.push(sql`p.tags @> ARRAY[${tag}]::text[]`);
    if (input.authorId)
      filters.push(sql`p.author_id = ${input.authorId}::uuid`);
    if (input.likedBy)
      filters.push(
        sql`EXISTS (SELECT 1 FROM post_likes selected WHERE selected.post_id = p.id AND selected.user_id = ${input.likedBy}::uuid)`,
      );
    const where = sql.join(filters, sql` AND `);
    const order =
      input.sort === 'popular'
        ? sql`"likeCount" DESC, p.created_at DESC, p.id DESC`
        : sql`p.created_at DESC, p.id DESC`;
    const [items, count] = await Promise.all([
      this.db.execute(
        sql`SELECT ${this.columns(viewerId)} FROM posts p JOIN users u ON u.id = p.author_id WHERE ${where} ORDER BY ${order} LIMIT ${input.pageSize} OFFSET ${(input.page - 1) * input.pageSize}`,
      ),
      this.db.execute(
        sql`SELECT count(*)::int AS total FROM posts p WHERE ${where}`,
      ),
    ]);
    return {
      items: items.rows,
      total: Number(count.rows[0]?.total ?? 0),
      page: input.page,
      pageSize: input.pageSize,
    };
  }

  async find(id: string, viewerId?: string) {
    const result = await this.db.execute(
      sql`SELECT ${this.columns(viewerId)} FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = ${id}::uuid`,
    );
    return result.rows[0] ?? null;
  }

  async create(
    input: CreatePostDto,
    authorId: string,
    thumbnailPath: string | null,
  ) {
    const id = randomUUID();
    await this.db.insert(posts).values({
      id,
      authorId,
      title: input.title.trim(),
      description: input.description.trim(),
      code: input.code?.trim() || null,
      tags: [...new Set(input.tags.map((tag) => tag.trim()).filter(Boolean))],
      thumbnailPath,
    });
    return this.find(id, authorId);
  }

  async tags(): Promise<string[]> {
    const result = await this.db.execute(
      sql`SELECT DISTINCT tag FROM posts, unnest(tags) AS tag WHERE tag <> '' ORDER BY tag`,
    );
    return result.rows.map((row) => String(row.tag));
  }

  async setLike(postId: string, userId: string, liked: boolean): Promise<void> {
    if (liked)
      await this.db
        .insert(postLikes)
        .values({ postId, userId })
        .onConflictDoNothing();
    else
      await this.db
        .delete(postLikes)
        .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
  }

  async comments(postId: string) {
    const result = await this.db.execute(sql`
      SELECT c.id, c.post_id AS "postId", c.parent_id AS "parentId", c.body, c.created_at AS "createdAt",
        u.id AS "authorId", u.name AS "authorName", u.handle AS "authorHandle", u.avatar_url AS "authorAvatarUrl"
      FROM comments c JOIN users u ON u.id = c.author_id
      WHERE c.post_id = ${postId}::uuid ORDER BY c.created_at ASC, c.id ASC
    `);
    return result.rows;
  }

  async findComment(id: string) {
    const [comment] = await this.db
      .select()
      .from(comments)
      .where(eq(comments.id, id));
    return comment ?? null;
  }

  async createComment(
    postId: string,
    authorId: string,
    body: string,
    parentId?: string,
  ) {
    const id = randomUUID();
    await this.db
      .insert(comments)
      .values({
        id,
        postId,
        authorId,
        body: body.trim(),
        parentId: parentId ?? null,
      });
    const result = await this.db.execute(sql`
      SELECT c.id, c.post_id AS "postId", c.parent_id AS "parentId", c.body, c.created_at AS "createdAt",
        u.id AS "authorId", u.name AS "authorName", u.handle AS "authorHandle", u.avatar_url AS "authorAvatarUrl"
      FROM comments c JOIN users u ON u.id = c.author_id WHERE c.id = ${id}::uuid
    `);
    return result.rows[0];
  }
}
