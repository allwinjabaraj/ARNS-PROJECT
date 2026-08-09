import { PrismaClient } from '@prisma/client';
import { envConfig } from './env.config.js';

export const prisma = new PrismaClient({
  log: envConfig.nodeEnv === 'development' ? ['query', 'error', 'warn'] : ['error'],
});
