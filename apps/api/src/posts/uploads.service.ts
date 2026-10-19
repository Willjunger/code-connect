import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';

export type UploadedImage = { buffer: Buffer; mimetype: string; size: number };

const imageTypes: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

@Injectable()
export class UploadsService {
  readonly directory = resolve(
    process.env.UPLOAD_DIR || resolve(process.cwd(), 'uploads'),
  );

  async save(image?: UploadedImage): Promise<string | null> {
    if (!image) return null;
    if (image.size > 5 * 1024 * 1024)
      throw new PayloadTooLargeException('Image exceeds 5 MB');
    const extension = imageTypes[image.mimetype];
    if (!extension)
      throw new BadRequestException(
        'Only JPEG, PNG and WebP images are accepted',
      );
    const valid =
      image.mimetype === 'image/png'
        ? image.buffer
            .subarray(0, 8)
            .equals(Buffer.from('89504e470d0a1a0a', 'hex'))
        : image.mimetype === 'image/jpeg'
          ? image.buffer.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))
          : image.buffer.toString('ascii', 0, 4) === 'RIFF' &&
            image.buffer.toString('ascii', 8, 12) === 'WEBP';
    if (!valid)
      throw new BadRequestException('Image contents do not match its type');
    await mkdir(this.directory, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(resolve(this.directory, filename), image.buffer);
    return filename;
  }

  async remove(filename: string | null): Promise<void> {
    if (filename)
      await unlink(resolve(this.directory, filename)).catch(() => undefined);
  }

  async get(filename: string): Promise<{ data: Buffer; type: string }> {
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename))
      throw new NotFoundException();
    const type = filename.endsWith('.png')
      ? 'image/png'
      : filename.endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg';
    try {
      return { data: await readFile(resolve(this.directory, filename)), type };
    } catch {
      throw new NotFoundException('Image not found');
    }
  }
}
