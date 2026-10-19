import { Controller, Get, Param, Res, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { UploadsService } from './uploads.service.js';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Get(':filename')
  async get(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const image = await this.uploads.get(filename);
    response.setHeader('Content-Type', image.type);
    response.setHeader('Cache-Control', 'public, max-age=86400');
    return new StreamableFile(image.data);
  }
}
