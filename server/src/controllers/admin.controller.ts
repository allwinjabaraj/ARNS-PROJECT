import { Request, Response, NextFunction } from 'express';
import { staffService } from '../services/staff.service.js';
import { busService } from '../services/bus.service.js';
import { routeService } from '../services/route.service.js';
import { tripService } from '../services/trip.service.js';
import { sendSuccess } from '../utils/response.utils.js';

export class AdminController {
  // --- DRIVERS ---
  async getDrivers(_req: Request, res: Response, next: NextFunction) {
    try {
      const drivers = await staffService.listDrivers();
      sendSuccess(res, 'Drivers retrieved successfully', drivers);
    } catch (error) {
      next(error);
    }
  }

  async createDriver(req: Request, res: Response, next: NextFunction) {
    try {
      const driver = await staffService.createDriver(req.body);
      sendSuccess(res, 'Driver created successfully', driver, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateDriver(req: Request, res: Response, next: NextFunction) {
    try {
      const driver = await staffService.updateDriver(req.params.id, req.body);
      sendSuccess(res, 'Driver updated successfully', driver);
    } catch (error) {
      next(error);
    }
  }

  async deleteDriver(req: Request, res: Response, next: NextFunction) {
    try {
      await staffService.deleteDriver(req.params.id);
      sendSuccess(res, 'Driver deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // --- CLEANERS ---
  async getCleaners(_req: Request, res: Response, next: NextFunction) {
    try {
      const cleaners = await staffService.listCleaners();
      sendSuccess(res, 'Cleaners retrieved successfully', cleaners);
    } catch (error) {
      next(error);
    }
  }

  async createCleaner(req: Request, res: Response, next: NextFunction) {
    try {
      const cleaner = await staffService.createCleaner(req.body);
      sendSuccess(res, 'Cleaner created successfully', cleaner, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateCleaner(req: Request, res: Response, next: NextFunction) {
    try {
      const cleaner = await staffService.updateCleaner(req.params.id, req.body);
      sendSuccess(res, 'Cleaner updated successfully', cleaner);
    } catch (error) {
      next(error);
    }
  }

  async deleteCleaner(req: Request, res: Response, next: NextFunction) {
    try {
      await staffService.deleteCleaner(req.params.id);
      sendSuccess(res, 'Cleaner deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // --- BUSES ---
  async getBuses(_req: Request, res: Response, next: NextFunction) {
    try {
      const buses = await busService.listBuses();
      sendSuccess(res, 'Buses retrieved successfully', buses);
    } catch (error) {
      next(error);
    }
  }

  async createBus(req: Request, res: Response, next: NextFunction) {
    try {
      const bus = await busService.createBus(req.body);
      sendSuccess(res, 'Bus registered with seat layout created', bus, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateBus(req: Request, res: Response, next: NextFunction) {
    try {
      const bus = await busService.updateBus(req.params.id, req.body);
      sendSuccess(res, 'Bus updated successfully', bus);
    } catch (error) {
      next(error);
    }
  }

  async deleteBus(req: Request, res: Response, next: NextFunction) {
    try {
      await busService.deleteBus(req.params.id);
      sendSuccess(res, 'Bus deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // --- ROUTES ---
  async getRoutes(_req: Request, res: Response, next: NextFunction) {
    try {
      const routes = await routeService.listRoutes();
      sendSuccess(res, 'Routes retrieved successfully', routes);
    } catch (error) {
      next(error);
    }
  }

  async createRoute(req: Request, res: Response, next: NextFunction) {
    try {
      const route = await routeService.createRoute(req.body);
      sendSuccess(res, 'Route and stop points created successfully', route, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateRoute(req: Request, res: Response, next: NextFunction) {
    try {
      const route = await routeService.updateRoute(req.params.id, req.body);
      sendSuccess(res, 'Route updated successfully', route);
    } catch (error) {
      next(error);
    }
  }

  async deleteRoute(req: Request, res: Response, next: NextFunction) {
    try {
      await routeService.deleteRoute(req.params.id);
      sendSuccess(res, 'Route deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // --- TRIPS ---
  async getTrips(_req: Request, res: Response, next: NextFunction) {
    try {
      const trips = await tripService.listTrips();
      sendSuccess(res, 'Scheduled trips retrieved successfully', trips);
    } catch (error) {
      next(error);
    }
  }

  async createTrip(req: Request, res: Response, next: NextFunction) {
    try {
      const trip = await tripService.createTrip(req.body);
      sendSuccess(res, 'Trip scheduled successfully', trip, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateTrip(req: Request, res: Response, next: NextFunction) {
    try {
      const trip = await tripService.updateTrip(req.params.id, req.body);
      sendSuccess(res, 'Scheduled trip updated successfully', trip);
    } catch (error) {
      next(error);
    }
  }

  async deleteTrip(req: Request, res: Response, next: NextFunction) {
    try {
      await tripService.deleteTrip(req.params.id);
      sendSuccess(res, 'Scheduled trip deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // --- TRAVEL HISTORY ---
  async getTravelHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        status: req.query.status as string,
        search: req.query.search as string,
        busType: req.query.busType as string,
        occupancyFilter: req.query.occupancyFilter as string,
      };
      const history = await tripService.getTravelHistory(filters);
      sendSuccess(res, 'Travel history records retrieved successfully', history);
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
