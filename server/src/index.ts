import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';

async function bootstrap(): Promise<void> {
  await connectDatabase();
  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(
      `[Jigyasa Samadhan API] Listening on http://localhost:${env.port} (CORS origins: ${env.clientUrls.join(', ')})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[Jigyasa Samadhan API] Received ${signal}. Shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('[Jigyasa Samadhan API] Failed to start:', error);
  process.exit(1);
});
