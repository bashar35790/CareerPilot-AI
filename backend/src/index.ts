import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { healthPayload, serviceInfo } from './config/service';
import { logger } from './lib/logger';
import { connectDatabase } from './lib/prisma';
import { sendSuccess } from './lib/response';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import routes from './routes';

const app = express();

app.disable('x-powered-by');

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', (_req, res) => {
  sendSuccess(res, serviceInfo());
});

app.get('/health', (_req, res) => {
  sendSuccess(res, healthPayload());
});

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

app.use('/api/v1', routes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Unable to connect to PostgreSQL on startup', {
      message: error instanceof Error ? error.message : String(error),
      hint: 'Check DATABASE_URL and run `npm run prisma:migrate` (local) or `prisma migrate deploy` (production).',
    });
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    logger.info(`CareerPilot backend listening on port ${env.PORT}`, { env: env.NODE_ENV });
  });
}

if (env.NODE_ENV !== 'test') {
  void startServer();
}

export default app;
