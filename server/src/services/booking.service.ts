import { bookingRepository } from '../repositories/booking.repository.js';
import { paymentService } from './payment.service.js';
import { CreateBookingInput } from '../models/booking.schema.js';

export class BookingService {
  /**
   * Complete checkout and issue confirmed booking with PNR
   */
  async processCheckout(userId: string, input: CreateBookingInput) {
    // 1. Process Mock Payment
    const paymentResult = await paymentService.processMockPayment(input.paymentSimulation);
    if (!paymentResult.success) {
      throw new Error(paymentResult.message);
    }

    // 2. Execute transactional booking creation
    const booking = await bookingRepository.createConfirmedBookingTx({
      userId,
      tripId: input.tripId,
      boardingPointId: input.boardingPointId,
      droppingPointId: input.droppingPointId,
      seatIds: input.seatIds,
      passengers: input.passengers,
    });

    return booking;
  }

  /**
   * Retrieve ticket by PNR with ownership verification & 2-hour driver privacy rule
   */
  async getTicketByPNR(pnr: string, requestingUserId: string, requestingUserRole: string) {
    const booking = await bookingRepository.getBookingByPNR(pnr);
    if (!booking) {
      throw new Error('Ticket with this PNR was not found.');
    }

    // Ownership check: Only booking owner or ADMIN can view ticket
    if (booking.userId !== requestingUserId && requestingUserRole !== 'ADMIN') {
      throw new Error('Unauthorized access: You do not have permission to view this ticket.');
    }

    // Apply 2-Hour Driver Contact Privacy Rule
    const now = new Date();
    const depTime = new Date(booking.trip.departureTime);
    const timeUntilDepartureMs = depTime.getTime() - now.getTime();
    
    // Admin always sees driver phone; Passenger sees phone only within 2h before departure window
    const isVisibleToUser = requestingUserRole === 'ADMIN' || (timeUntilDepartureMs <= 2 * 60 * 60 * 1000 && timeUntilDepartureMs >= -24 * 60 * 60 * 1000);

    const driverPhone = booking.trip.driver?.phone || 'N/A';
    let driverInfo = {
      fullName: booking.trip.driver?.fullName || 'Assigned Driver',
      phone: isVisibleToUser ? driverPhone : 'Visible 2 hours before departure',
      isPhoneVisible: isVisibleToUser,
    };

    return {
      id: booking.id,
      pnr: booking.pnr,
      totalAmount: Number(booking.totalAmount),
      bookingStatus: booking.bookingStatus,
      paymentStatus: booking.paymentStatus,
      createdAt: booking.createdAt,
      trip: {
        id: booking.trip.id,
        busNumber: booking.trip.bus.busNumber,
        busType: booking.trip.bus.busType,
        sourceCity: booking.trip.route.sourceCity,
        destinationCity: booking.trip.route.destinationCity,
        departureTime: booking.trip.departureTime,
        arrivalTime: booking.trip.arrivalTime,
        durationMinutes: booking.trip.durationMinutes,
        driver: driverInfo,
        cleaner: {
          fullName: booking.trip.cleaner?.fullName || 'Assigned Cleaner',
        },
      },
      boardingPoint: booking.boardingPoint,
      droppingPoint: booking.droppingPoint,
      passengers: booking.passengers.map((p) => ({
        seatNumber: p.seat.seatNumber,
        passengerName: p.passengerName,
        age: p.age,
        gender: p.gender,
      })),
      payment: booking.payment,
    };
  }

  /**
   * Retrieve all bookings for passenger
   */
  async getPassengerBookings(userId: string) {
    const bookings = await bookingRepository.getUserBookings(userId);
    return bookings.map((b) => ({
      id: b.id,
      pnr: b.pnr,
      tripId: b.tripId,
      sourceCity: b.trip.route.sourceCity,
      destinationCity: b.trip.route.destinationCity,
      busNumber: b.trip.bus.busNumber,
      departureTime: b.trip.departureTime,
      totalAmount: Number(b.totalAmount),
      seatNumbers: b.passengers.map((p) => p.seat.seatNumber).join(', '),
      passengerCount: b.passengers.length,
      bookingStatus: b.bookingStatus,
      createdAt: b.createdAt,
    }));
  }
}

export const bookingService = new BookingService();
