import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
    // fastiy/cors
  });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
