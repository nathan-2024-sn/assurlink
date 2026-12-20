import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Lots de télémétrie IoT volumineux (jusqu'à 5 000 événements par requête).
  app.useBodyParser('json', { limit: '5mb' });
  // La racine « / » reste hors préfixe pour servir la page d'accueil de l'API.
  app.setGlobalPrefix('api/v1', { exclude: ['/'] });
  app.enableCors();

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  await app.listen(port);
  console.log(`Server running on http://localhost:${port}/api/v1`);
}

bootstrap();
