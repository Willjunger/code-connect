import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/dto/api-error-response.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { AuthGuard, type AuthenticatedRequest } from './auth.guard.js';

@ApiTags('users')
@Controller('users')
export class MeController {
  @Get('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ type: UserResponseDto })
  @ApiResponse({ status: 401, type: ApiErrorResponseDto })
  getMe(@Request() request: AuthenticatedRequest): UserResponseDto {
    return request.user;
  }
}
