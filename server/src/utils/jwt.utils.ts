import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';
import { UserRole } from '../constants/roles.js';

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, envConfig.jwtSecret, {
    expiresIn: envConfig.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, envConfig.jwtSecret) as JwtPayload;
};
