import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // AJOUTEZ JUSTE CES LIGNES pour CORS
  app.enableCors({
    origin: [
      'http://localhost:3000',      // React Native Web
      'http://localhost:19006',     // Expo Web
      'http://localhost:19000',     // Expo Dev Server
      'exp://localhost:19000',      // Expo (format alternatif)
      /\.localhost\.3000$/,         // Pour les sous-domaines locaux
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
      'Access-Control-Allow-Origin',
    ],
    exposedHeaders: [
      'Content-Length',
      'Authorization',
    ],
    maxAge: 86400, // 24 heures en secondes
  });
  
  const port = process.env.PORT || 3001;
  
  await app.listen(port);
  console.log(`🚀 Backend démarré sur http://localhost:${port}`);
  console.log(`🌍 CORS activé pour React Native (port 3000)`);
}
bootstrap();