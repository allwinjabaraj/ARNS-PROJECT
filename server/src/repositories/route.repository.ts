import { prisma } from '../config/prisma.config.js';

export interface StopInput {
  stopName: string;
  landmark?: string;
  offsetMinutes: number;
}

export class RouteRepository {
  async getAllRoutes() {
    return prisma.route.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        boardingPoints: { orderBy: { departureOffsetMinutes: 'asc' } },
        droppingPoints: { orderBy: { arrivalOffsetMinutes: 'asc' } },
        _count: { select: { trips: true } },
      },
    });
  }

  async getRouteById(id: string) {
    return prisma.route.findUnique({
      where: { id },
      include: {
        boardingPoints: { orderBy: { departureOffsetMinutes: 'asc' } },
        droppingPoints: { orderBy: { arrivalOffsetMinutes: 'asc' } },
      },
    });
  }

  async createRoute(data: {
    sourceCity: string;
    destinationCity: string;
    distanceKm: number;
    estimatedDurationMinutes: number;
    boardingPoints: StopInput[];
    droppingPoints: StopInput[];
  }) {
    return prisma.route.create({
      data: {
        sourceCity: data.sourceCity,
        destinationCity: data.destinationCity,
        distanceKm: data.distanceKm,
        estimatedDurationMinutes: data.estimatedDurationMinutes,
        boardingPoints: {
          create: data.boardingPoints.map((bp) => ({
            stopName: bp.stopName,
            landmark: bp.landmark,
            departureOffsetMinutes: bp.offsetMinutes,
          })),
        },
        droppingPoints: {
          create: data.droppingPoints.map((dp) => ({
            stopName: dp.stopName,
            landmark: dp.landmark,
            arrivalOffsetMinutes: dp.offsetMinutes,
          })),
        },
      },
      include: {
        boardingPoints: true,
        droppingPoints: true,
      },
    });
  }

  async updateRoute(
    id: string,
    data: Partial<{
      sourceCity: string;
      destinationCity: string;
      distanceKm: number;
      estimatedDurationMinutes: number;
    }>
  ) {
    return prisma.route.update({
      where: { id },
      data,
      include: {
        boardingPoints: true,
        droppingPoints: true,
      },
    });
  }

  async deleteRoute(id: string) {
    return prisma.route.delete({ where: { id } });
  }
}

export const routeRepository = new RouteRepository();
