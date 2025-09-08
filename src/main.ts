import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { EnvService } from './env/env.service';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // logger: ['warn', 'error'],
  });

  // app.set('trust proxy', true);

  const config = new DocumentBuilder()
    .setTitle('Example API')
    .setDescription('Example API description')
    .setVersion('1.0')
    .build();

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // This is crucial!
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document);

  app.use(
    '/docs',
    apiReference({
      theme: 'purple',
      spec: {
        content: document,
      },
    }),
  );

  const env = app.get(EnvService);
  const port = env.get('PORT');

  await app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`);
  });
}
bootstrap();
