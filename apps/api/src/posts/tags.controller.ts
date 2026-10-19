import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PostsService } from './posts.service.js';

@ApiTags('tags')
@Controller('tags')
export class TagsController {
  constructor(private readonly posts: PostsService) {}
  @Get() list() {
    return this.posts.tags();
  }
}
