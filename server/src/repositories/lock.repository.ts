import { prisma } from '../config/prisma.config.js';

export class LockRepository {
  /**
   * Delete expired locks from the database
   */
  async deleteExpiredLocks(): Promise<number> {
    const result = await prisma.seatLock.deleteMany({
      where: {
        expiresAt: {
          lte: new Date(),
        },
      },
    });
    return result.count;
  }

  /**
   * Get active valid locks for a given trip
   */
  async getActiveTripLocks(tripId: string) {
    return prisma.seatLock.findMany({
      where: {
        tripId,
        expiresAt: {
          gt: new Date(),
        },
      },
    });
  }

  /**
   * Acquire temporary seat locks in an atomic transaction
   */
  async holdSeatsAtomic(
    tripId: string,
    seatIds: string[],
    userId: string,
    lockDurationMs: number = 10 * 60 * 1000 // 10 minutes
  ) {
    return prisma.$transaction(async (tx) => {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + lockDurationMs);

      // 1. Check if seats are already booked
      const confirmedBookings = await tx.bookingPassenger.findMany({
        where: {
          seatId: { in: seatIds },
          booking: {
            tripId,
            bookingStatus: 'CONFIRMED',
          },
        },
        include: { seat: true },
      });

      if (confirmedBookings.length > 0) {
        const bookedSeatNumbers = confirmedBookings.map((b) => b.seat.seatNumber).join(', ');
        throw new Error(`Seat(s) [${bookedSeatNumbers}] are already booked.`);
      }

      // 2. Check if seats are locked by another user
      const existingLocks = await tx.seatLock.findMany({
        where: {
          tripId,
          seatId: { in: seatIds },
          expiresAt: { gt: now },
          userId: { not: userId },
        },
        include: { seat: true },
      });

      if (existingLocks.length > 0) {
        const lockedSeatNumbers = existingLocks.map((l) => l.seat.seatNumber).join(', ');
        throw new Error(`Seat(s) [${lockedSeatNumbers}] are currently held by another passenger.`);
      }

      // 3. Clear any existing locks for this user & these seats
      await tx.seatLock.deleteMany({
        where: {
          tripId,
          seatId: { in: seatIds },
          userId,
        },
      });

      // 4. Create new lock records
      const lockData = seatIds.map((seatId) => ({
        tripId,
        seatId,
        userId,
        expiresAt,
      }));

      await tx.seatLock.createMany({ data: lockData });

      return {
        tripId,
        seatIds,
        userId,
        expiresAt,
      };
    });
  }

  /**
   * Release locks for a user on a trip
   */
  async releaseUserLocks(tripId: string, userId: string, seatIds?: string[]) {
    const whereClause: any = { tripId, userId };
    if (seatIds && seatIds.length > 0) {
      whereClause.seatId = { in: seatIds };
    }
    return prisma.seatLock.deleteMany({ where: whereClause });
  }
}

export const lockRepository = new LockRepository();
