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

  let isShuttingDown = false;
  const shutdown = async (signal: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`[Jigyasa Samadhan API] Received ${signal}. Shutting down...`);

    const forceTimer = setTimeout(() => {
      console.error('[Jigyasa Samadhan API] Forced exit after shutdown timeout.');
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    server.close(async () => {
      await disconnectDatabase();
      clearTimeout(forceTimer);
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('[Jigyasa Samadhan API] Unhandled Rejection:', reason);
  });
  process.on('uncaughtException', (error) => {
    console.error('[Jigyasa Samadhan API] Uncaught Exception:', error);
    void shutdown('uncaughtException');
  });
}

bootstrap().catch((error) => {
  console.error('[Jigyasa Samadhan API] Failed to start:', error);
  process.exit(1);
});
