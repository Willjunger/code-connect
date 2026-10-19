import type { INestApplication } from '@nestjs/common';

export function configureCors(app: INestApplication): void {
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' });
}
