import { prisma } from '../config/prisma.config.js';
import crypto from 'crypto';

export class PnrService {
  /**
   * Generate a unique 8-character uppercase alphanumeric PNR: ARNS-XXXXXXXX
   */
  async generateUniquePNR(): Promise<string> {
    const maxAttempts = 10;

    for (let i = 0; i < maxAttempts; i++) {
      const randomCode = crypto.randomBytes(4).toString('hex').toUpperCase(); // 8 chars
      const pnr = `ARNS-${randomCode}`;

      // Check database uniqueness constraint
      const existing = await prisma.booking.findUnique({
        where: { pnr },
        select: { id: true },
      });

      if (!existing) {
        return pnr;
      }
    }

    throw new Error('Could not generate a unique PNR. Please try again.');
  }
}

export const pnrService = new PnrService();
