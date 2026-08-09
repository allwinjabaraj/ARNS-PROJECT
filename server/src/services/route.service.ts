import { routeRepository, StopInput } from '../repositories/route.repository.js';

export class RouteService {
  async listRoutes() {
    return routeRepository.getAllRoutes();
  }

  async getRoute(id: string) {
    const route = await routeRepository.getRouteById(id);
    if (!route) throw new Error('Route not found');
    return route;
  }

  async createRoute(data: {
    sourceCity: string;
    destinationCity: string;
    distanceKm: number;
    estimatedDurationMinutes: number;
    boardingPoints: StopInput[];
    droppingPoints: StopInput[];
  }) {
    return routeRepository.createRoute(data);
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
    const route = await routeRepository.getRouteById(id);
    if (!route) throw new Error('Route not found');
    return routeRepository.updateRoute(id, data);
  }

  async deleteRoute(id: string) {
    const route = await routeRepository.getRouteById(id);
    if (!route) throw new Error('Route not found');
    return routeRepository.deleteRoute(id);
  }
}

export const routeService = new RouteService();
