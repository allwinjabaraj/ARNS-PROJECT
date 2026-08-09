"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding ARNS Travels demo database...');
    // 1. Seed Admin & Demo Passenger User
    const adminPasswordHash = await bcryptjs_1.default.hash('admin123', 10);
    const passengerPasswordHash = await bcryptjs_1.default.hash('passenger123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@arns.com' },
        update: {},
        create: {
            fullName: 'System Administrator',
            email: 'admin@arns.com',
            phone: '9999988888',
            passwordHash: adminPasswordHash,
            role: client_1.Role.ADMIN,
        },
    });
    const passenger = await prisma.user.upsert({
        where: { email: 'passenger@arns.com' },
        update: {},
        create: {
            fullName: 'Rahul Sharma',
            email: 'passenger@arns.com',
            phone: '9876543210',
            passwordHash: passengerPasswordHash,
            role: client_1.Role.PASSENGER,
        },
    });
    console.log(`✅ Users created: Admin (${admin.email}), Passenger (${passenger.email})`);
    // 2. Seed Drivers
    const driver1 = await prisma.driver.upsert({
        where: { licenseNumber: 'DL-KA-2024-001928' },
        update: {},
        create: {
            fullName: 'Ramesh Gowda',
            phone: '9845011223',
            licenseNumber: 'DL-KA-2024-001928',
            status: client_1.StaffStatus.ACTIVE,
        },
    });
    const driver2 = await prisma.driver.upsert({
        where: { licenseNumber: 'DL-MH-2023-883719' },
        update: {},
        create: {
            fullName: 'Venkatesh Patil',
            phone: '9765432109',
            licenseNumber: 'DL-MH-2023-883719',
            status: client_1.StaffStatus.ACTIVE,
        },
    });
    console.log(`✅ Drivers created: ${driver1.fullName}, ${driver2.fullName}`);
    // 3. Seed Cleaners
    const cleaner1 = await prisma.cleaner.upsert({
        where: { employeeId: 'CLN-KA-001' },
        update: {},
        create: {
            fullName: 'Suresh Kumar',
            phone: '9123456789',
            employeeId: 'CLN-KA-001',
            status: client_1.StaffStatus.ACTIVE,
        },
    });
    const cleaner2 = await prisma.cleaner.upsert({
        where: { employeeId: 'CLN-KA-002' },
        update: {},
        create: {
            fullName: 'Manjunath B',
            phone: '9234567890',
            employeeId: 'CLN-KA-002',
            status: client_1.StaffStatus.ACTIVE,
        },
    });
    console.log(`✅ Cleaners created: ${cleaner1.fullName}, ${cleaner2.fullName}`);
    // 4. Seed Bus & Auto-generated Seats
    let bus1 = await prisma.bus.findUnique({ where: { busNumber: 'ARNS-LUX-01' } });
    if (!bus1) {
        bus1 = await prisma.bus.create({
            data: {
                busNumber: 'ARNS-LUX-01',
                registrationNumber: 'KA-01-EQ-9988',
                busType: client_1.BusType.AC_SLEEPER,
                totalCapacity: 30,
                layoutConfig: { rows: 8, cols: 4, decks: ['LOWER', 'UPPER'] },
            },
        });
        const seats = [];
        for (let i = 1; i <= 15; i++) {
            seats.push({ busId: bus1.id, seatNumber: `L${i}`, deck: client_1.Deck.LOWER, seatType: client_1.SeatType.SINGLE_SLEEPER, priceMultiplier: 1.15 });
            seats.push({ busId: bus1.id, seatNumber: `U${i}`, deck: client_1.Deck.UPPER, seatType: client_1.SeatType.SINGLE_SLEEPER, priceMultiplier: 1.10 });
        }
        await prisma.seat.createMany({ data: seats });
    }
    let bus2 = await prisma.bus.findUnique({ where: { busNumber: 'ARNS-VOL-02' } });
    if (!bus2) {
        bus2 = await prisma.bus.create({
            data: {
                busNumber: 'ARNS-VOL-02',
                registrationNumber: 'KA-05-AB-1234',
                busType: client_1.BusType.LUXURY_MULTI_AXLE,
                totalCapacity: 36,
                layoutConfig: { rows: 9, cols: 4, decks: ['LOWER'] },
            },
        });
        const seats = [];
        for (let i = 1; i <= 36; i++) {
            seats.push({
                busId: bus2.id,
                seatNumber: `S${i}`,
                deck: client_1.Deck.LOWER,
                seatType: i % 4 === 1 || i % 4 === 0 ? client_1.SeatType.WINDOW : client_1.SeatType.AISLE,
                priceMultiplier: 1.00,
            });
        }
        await prisma.seat.createMany({ data: seats });
    }
    console.log(`✅ Buses & Seats configured: ${bus1.busNumber}, ${bus2.busNumber}`);
    // 5. Seed Route & Stops
    let route1 = await prisma.route.findUnique({
        where: { sourceCity_destinationCity: { sourceCity: 'Bangalore', destinationCity: 'Chennai' } },
    });
    if (!route1) {
        route1 = await prisma.route.create({
            data: {
                sourceCity: 'Bangalore',
                destinationCity: 'Chennai',
                distanceKm: 346.5,
                estimatedDurationMinutes: 420,
                boardingPoints: {
                    create: [
                        { stopName: 'Majestic Bus Stand', landmark: 'Platform 5', departureOffsetMinutes: 0 },
                        { stopName: 'Electronic City Toll', landmark: 'Near Elevated Flyover', departureOffsetMinutes: 45 },
                        { stopName: 'Hosur Bus Stop', landmark: 'Opposite Railway Station', departureOffsetMinutes: 90 },
                    ],
                },
                droppingPoints: {
                    create: [
                        { stopName: 'Koyambedu Bus Terminal', landmark: 'Gate 2 Main Entrance', arrivalOffsetMinutes: 0 },
                        { stopName: 'Tambaram', landmark: 'Railway Station West', arrivalOffsetMinutes: 30 },
                    ],
                },
            },
        });
    }
    console.log(`✅ Route & Stops created: ${route1.sourceCity} ➔ ${route1.destinationCity}`);
    // 6. Seed Scheduled Trip
    const now = new Date();
    const depTime = new Date(now.getTime() + 4 * 60 * 60 * 1000); // Departure 4 hours from now
    const arrTime = new Date(depTime.getTime() + 7 * 60 * 60 * 1000); // 7 hours duration
    const existingTrip = await prisma.trip.findFirst({ where: { busId: bus1.id } });
    if (!existingTrip) {
        await prisma.trip.create({
            data: {
                busId: bus1.id,
                routeId: route1.id,
                driverId: driver1.id,
                cleanerId: cleaner1.id,
                departureTime: depTime,
                arrivalTime: arrTime,
                durationMinutes: 420,
                basePrice: 850.00,
                status: client_1.TripStatus.SCHEDULED,
            },
        });
        console.log('✅ Demo Scheduled Trip created successfully!');
    }
    console.log('🎉 Database seeding completed!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
