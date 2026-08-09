import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET || 'arns_default_jwt_secret_key_change_in_production_991823';

if (isProduction) {
  if (!process.env.CLIENT_URL) {
    console.warn('⚠️ WARNING: CLIENT_URL environment variable is not explicitly set in production!');
  }
  if (!process.env.JWT_SECRET || jwtSecret.includes('arns_default_jwt')) {
    console.warn('⚠️ WARNING: Default JWT_SECRET is being used in production. Please set a strong JWT_SECRET environment variable!');
  }
}

export const envConfig = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/arns_travels?schema=public',
  directUrl: process.env.DIRECT_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/arns_travels?schema=public',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  isProduction,
  cookieSameSite: (isProduction && process.env.CLIENT_URL && !process.env.CLIENT_URL.includes('localhost') ? 'none' : 'lax') as 'lax' | 'none',
};
