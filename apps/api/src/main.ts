import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureCors } from './cors.js';
import { setupSwagger } from './swagger.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureCors(app);
  setupSwagger(app);
  const port = process.env.PORT ?? 3000;

  await app.listen(port);
  console.log('API listening on port', port);
}
await bootstrap();
