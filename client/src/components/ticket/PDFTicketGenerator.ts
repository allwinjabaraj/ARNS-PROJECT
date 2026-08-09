import { jsPDF } from 'jspdf';

export interface PDFTicketData {
  pnr: string;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
  trip: {
    busNumber: string;
    busType: string;
    sourceCity: string;
    destinationCity: string;
    departureTime: string;
    arrivalTime: string;
    durationMinutes: number;
    driver?: { fullName: string; phone: string };
  };
  boardingPoint: { stopName: string; landmark?: string };
  droppingPoint: { stopName: string; landmark?: string };
  passengers: Array<{ seatNumber: string; passengerName: string; age: number; gender: string }>;
}

export const downloadPDFTicket = (data: PDFTicketData) => {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(19, 25, 39); // Deep dark blue #131927
  doc.rect(0, 0, 210, 32, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text('ARNS Travels', 14, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Official E-Ticket & Boarding Pass', 14, 25);

  // PNR Badge Box
  doc.setFillColor(59, 130, 246); // Primary blue
  doc.roundedRect(140, 8, 56, 18, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PNR NUMBER', 144, 14);
  doc.setFontSize(12);
  doc.text(data.pnr, 144, 22);

  // Section 1: Journey Details
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 25, 39);
  doc.text(`${data.trip.sourceCity}  ->  ${data.trip.destinationCity}`, 14, 46);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  const depStr = new Date(data.trip.departureTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const arrStr = new Date(data.trip.arrivalTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  doc.text(`Departure: ${depStr} | Arrival: ${arrStr} | Bus: ${data.trip.busNumber} (${data.trip.busType.replace(/_/g, ' ')})`, 14, 53);

  // Divider Line
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 58, 196, 58);

  // Boarding & Dropping Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 64, 182, 32, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Boarding Point:', 20, 74);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.boardingPoint.stopName} (${data.boardingPoint.landmark || 'Main Gate'})`, 55, 74);

  doc.setFont('helvetica', 'bold');
  doc.text('Dropping Point:', 20, 86);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.droppingPoint.stopName} (${data.droppingPoint.landmark || 'Main Gate'})`, 55, 86);

  // Section 2: Passenger Manifest Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(19, 25, 39);
  doc.text('Passenger Manifest & Seats', 14, 108);

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 112, 182, 10, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('SEAT NO.', 20, 118);
  doc.text('PASSENGER NAME', 60, 118);
  doc.text('AGE', 130, 118);
  doc.text('GENDER', 160, 118);

  // Table Rows
  let y = 128;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);

  data.passengers.forEach((p) => {
    doc.text(p.seatNumber, 20, y);
    doc.text(p.passengerName, 60, y);
    doc.text(String(p.age), 130, y);
    doc.text(p.gender, 160, y);
    y += 10;
  });

  // Divider
  doc.line(14, y + 4, 196, y + 4);

  // Fare Summary Box
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Total Fare Paid:', 14, y);
  doc.setTextColor(16, 185, 129);
  doc.text(`INR ${data.totalAmount}.00`, 55, y);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Payment Status: ${data.paymentStatus} | Booking Status: ${data.bookingStatus}`, 14, y + 8);

  // Footer Note
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Please present this e-ticket along with a valid Government ID at the time of boarding.', 14, 280);

  // Save PDF file
  doc.save(`ARNS-Ticket-${data.pnr}.pdf`);
};
