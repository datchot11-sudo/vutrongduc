import express, { type Express } from 'express';
import { api, apiErrorHandler } from './api.js';
import { prepareDatabase } from './seed.js';

let ready: Promise<boolean> | undefined;

/** Chuẩn bị database một lần; lỗi thì lần gọi sau thử lại. */
export function databaseReady(): Promise<boolean> {
  ready ??= prepareDatabase().catch((error) => {
    ready = undefined;
    throw error;
  });
  return ready;
}

/** Phần API, dùng chung cho server chạy trên máy và cho Vercel. */
export function createApp(): Express {
  const app = express();
  // Vercel đứng trước server nên địa chỉ thật của người dùng nằm trong X-Forwarded-For.
  if (process.env.VERCEL) app.set('trust proxy', true);
  app.use('/api', express.json({ limit: '15mb' }));
  app.use('/api', (_req, _res, next) => {
    databaseReady().then(() => next(), next);
  });
  app.use('/api', api, apiErrorHandler);
  return app;
}
