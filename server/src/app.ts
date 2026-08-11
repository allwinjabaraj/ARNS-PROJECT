import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { envConfig } from './config/env.config.js';
import apiRouter from './routes/index.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();

// Extract configured client origins (supporting comma-separated origins and trailing-slash normalization)
const configuredOrigins = (envConfig.clientUrl || '')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...configuredOrigins,
    'https://arns-project.vercel.app',
    'https://arns-travels.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
  ])
);

// Middlewares
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like health checks, server-to-server, curl)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, '');

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      if (!envConfig.isProduction) {
        // Allow dynamic local network dev origins during development
        return callback(null, true);
      }

      // Production strict CORS check - reject unlisted origins
      return callback(new Error(`CORS Policy: Origin ${origin} not allowed by ARNS Travels`), false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check Endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'OK',
    service: 'ARNS Travels API',
    environment: envConfig.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/v1', apiRouter);

// Global Error Handler
app.use(errorHandler);

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(envConfig.port, () => {
    console.log(`🚀 ARNS Travels Server running on port ${envConfig.port} (${envConfig.nodeEnv})`);
    console.log(`🌍 API available at /api/v1`);
  });
}

export default app;
