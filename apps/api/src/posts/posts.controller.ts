import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { OptionalAuthGuard } from '../auth/optional-auth.guard.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { ListPostsDto } from './dto/list-posts.dto.js';
import { PostsService } from './posts.service.js';
import type { UploadedImage } from './uploads.service.js';

type OptionalRequest = Partial<AuthenticatedRequest>;

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  @UseGuards(OptionalAuthGuard)
  list(@Query() query: ListPostsDto, @Request() request: OptionalRequest) {
    return this.posts.list(query, request.user?.id);
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  find(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() request: OptionalRequest,
  ) {
    return this.posts.find(id, request.user?.id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('thumbnail', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  create(
    @Body() input: CreatePostDto,
    @UploadedFile() image: UploadedImage | undefined,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.posts.create(input, request.user.id, image);
  }

  @Put(':id/likes/me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  setLike(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.posts.setLike(id, request.user.id, true);
  }

  @Delete(':id/likes/me')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  removeLike(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.posts.setLike(id, request.user.id, false);
  }

  @Get(':id/comments')
  comments(@Param('id', ParseUUIDPipe) id: string) {
    return this.posts.comments(id);
  }

  @Post(':id/comments')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  createComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreateCommentDto,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.posts.createComment(id, request.user.id, input);
  }
}
