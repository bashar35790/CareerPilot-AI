import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { healthPayload, serviceInfo } from './config/service';
import { sendSuccess } from './lib/response';
import { logger } from './lib/logger';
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

// Root and root-level health endpoints so platform probes (Render, uptime
// monitors, load balancers) receive a 200 instead of a 404. Express also
// responds to HEAD requests for these GET routes.
app.get('/', (_req, res) => {
  sendSuccess(res, serviceInfo());
});

app.get('/health', (_req, res) => {
  sendSuccess(res, healthPayload());
});

app.use('/api/v1', routes);

app.use(notFoundHandler);
app.use(errorHandler);

if (env.NODE_ENV !== 'test') {
  app.listen(env.PORT, () => {
    logger.info(`CareerPilot backend listening on port ${env.PORT}`, { env: env.NODE_ENV });
  });
}

export default app;
