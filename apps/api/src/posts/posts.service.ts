import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { ListPostsDto } from './dto/list-posts.dto.js';
import { PostsRepository } from './posts.repository.js';
import { UploadedImage, UploadsService } from './uploads.service.js';

@Injectable()
export class PostsService {
  constructor(
    private readonly repository: PostsRepository,
    private readonly uploads: UploadsService,
  ) {}

  list(input: ListPostsDto, viewerId?: string) {
    return this.repository.list(input, viewerId);
  }
  tags() {
    return this.repository.tags();
  }

  async find(id: string, viewerId?: string) {
    const post = await this.repository.find(id, viewerId);
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(input: CreatePostDto, authorId: string, image?: UploadedImage) {
    if (
      input.tags.length > 8 ||
      input.tags.some((tag) => !tag.trim() || tag.length > 30)
    )
      throw new BadRequestException(
        'Provide up to eight tags of at most 30 characters',
      );
    const filename = await this.uploads.save(image);
    try {
      return await this.repository.create(input, authorId, filename);
    } catch (error) {
      await this.uploads.remove(filename);
      throw error;
    }
  }

  async setLike(postId: string, userId: string, liked: boolean) {
    await this.find(postId);
    await this.repository.setLike(postId, userId, liked);
    return this.find(postId, userId);
  }

  async comments(postId: string) {
    await this.find(postId);
    return this.repository.comments(postId);
  }

  async createComment(
    postId: string,
    authorId: string,
    input: CreateCommentDto,
  ) {
    await this.find(postId);
    if (!input.body.trim())
      throw new BadRequestException('Comment cannot be blank');
    if (input.parentId) {
      const parent = await this.repository.findComment(input.parentId);
      if (!parent || parent.postId !== postId)
        throw new NotFoundException('Parent comment not found');
      if (parent.parentId)
        throw new BadRequestException('Replies are limited to one level');
    }
    return this.repository.createComment(
      postId,
      authorId,
      input.body,
      input.parentId,
    );
  }
}
