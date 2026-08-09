import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QRCodeTicketProps {
  pnr: string;
  busNumber: string;
  seatCount: number;
}

export const QRCodeTicket: React.FC<QRCodeTicketProps> = ({ pnr, busNumber, seatCount }) => {
  const qrPayload = JSON.stringify({
    system: 'ARNS Travels Ticket Verification',
    pnr,
    busNumber,
    seatCount,
    verifiedAt: new Date().toISOString(),
  });

  return (
    <div style={{
      display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      padding: 16, borderRadius: 16, background: '#ffffff', color: '#000000', boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
    }}>
      <QRCodeSVG value={qrPayload} size={130} level="M" />
      <span style={{ fontSize: '0.75rem', fontWeight: 700, fontFamily: 'monospace', letterSpacing: '0.05em' }}>
        {pnr}
      </span>
    </div>
  );
};
