import { prisma } from '../config/prisma.config.js';

export class BusRepository {
  async getAllBuses() {
    return prisma.bus.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        seats: true,
        _count: { select: { trips: true } },
      },
    });
  }

  async getBusById(id: string) {
    return prisma.bus.findUnique({
      where: { id },
      include: {
        seats: true,
        _count: { select: { trips: true } },
      },
    });
  }

  async getBusByNumber(busNumber: string) {
    return prisma.bus.findUnique({ where: { busNumber } });
  }

  async createBus(data: {
    busNumber: string;
    registrationNumber: string;
    busType: string;
    totalCapacity: number;
    layoutConfig?: any;
  }) {
    // 1. Create Bus Record
    const bus = await prisma.bus.create({
      data: {
        busNumber: data.busNumber,
        registrationNumber: data.registrationNumber,
        busType: data.busType,
        totalCapacity: data.totalCapacity,
        layoutConfig: typeof data.layoutConfig === 'string' ? data.layoutConfig : JSON.stringify(data.layoutConfig || { rows: 9, cols: 4, decks: ['LOWER'] }),
      },
    });

    // 2. Auto-generate seats for this bus layout
    const isSleeper = data.busType.includes('SLEEPER');
    const seatsData = [];

    if (isSleeper) {
      const halfCapacity = Math.floor(data.totalCapacity / 2);
      // Lower Deck
      for (let i = 1; i <= halfCapacity; i++) {
        seatsData.push({
          busId: bus.id,
          seatNumber: `L${i}`,
          deck: 'LOWER',
          seatType: 'SINGLE_SLEEPER',
          priceMultiplier: 1.15,
        });
      }
      // Upper Deck
      for (let i = 1; i <= halfCapacity; i++) {
        seatsData.push({
          busId: bus.id,
          seatNumber: `U${i}`,
          deck: 'UPPER',
          seatType: 'SINGLE_SLEEPER',
          priceMultiplier: 1.10,
        });
      }
    } else {
      // Seater
      for (let i = 1; i <= data.totalCapacity; i++) {
        const isWindow = i % 4 === 1 || i % 4 === 0;
        seatsData.push({
          busId: bus.id,
          seatNumber: `S${i}`,
          deck: 'LOWER',
          seatType: isWindow ? 'WINDOW' : 'AISLE',
          priceMultiplier: 1.00,
        });
      }
    }

    await prisma.seat.createMany({ data: seatsData });

    return this.getBusById(bus.id);
  }

  async updateBus(
    id: string,
    data: Partial<{
      busNumber: string;
      registrationNumber: string;
      busType: string;
      totalCapacity: number;
      layoutConfig?: any;
    }>
  ) {
    const updateData: any = { ...data };
    if (updateData.layoutConfig && typeof updateData.layoutConfig !== 'string') {
      updateData.layoutConfig = JSON.stringify(updateData.layoutConfig);
    }
    return prisma.bus.update({
      where: { id },
      data: updateData,
      include: { seats: true },
    });
  }

  async deleteBus(id: string) {
    return prisma.bus.delete({ where: { id } });
  }
}

export const busRepository = new BusRepository();
