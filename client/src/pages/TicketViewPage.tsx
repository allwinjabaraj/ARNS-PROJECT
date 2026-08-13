import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { QRCodeTicket } from '../components/ticket/QRCodeTicket';
import { downloadPDFTicket } from '../components/ticket/PDFTicketGenerator';
import { CheckCircle2, Download } from 'lucide-react';
import { formatDateTimeIST } from '../utils/time.utils';

export interface TicketViewPageProps {
  pnr: string;
  onBackToHome?: () => void;
  onBackToSearch?: () => void;
}

export const TicketViewPage: React.FC<TicketViewPageProps> = ({ pnr, onBackToHome, onBackToSearch }) => {
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTicket = async () => {
    setLoading(true);
    const res = await apiRequest<any>(`/bookings/${pnr}`);
    if (res.success && res.data) {
      setTicket(res.data);
    } else {
      setError(res.message || 'Failed to load ticket');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTicket();
  }, [pnr]);

  const handleBack = () => {
    if (onBackToSearch) onBackToSearch();
    else if (onBackToHome) onBackToHome();
  };

  if (loading) return <p style={{ color: 'var(--color-text-muted)', padding: 32 }}>Loading confirmed E-Ticket...</p>;
  if (error || !ticket) return <p style={{ color: '#fb7185', padding: 32 }}>{error || 'Ticket unavailable'}</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 750, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={handleBack} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>
          ← Back to Search
        </button>

        <button
          onClick={() => downloadPDFTicket(ticket)}
          className="btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          <Download size={16} /> Download PDF Ticket
        </button>
      </div>

      {/* Main E-Ticket Card */}
      <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24, border: '2px solid rgba(59, 130, 246, 0.4)' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={24} color="#10b981" />
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>E-Ticket Confirmed</h3>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>PNR Reference Code:</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#38bdf8', marginLeft: 6 }}>{ticket.pnr}</span>
          </div>

          <span className="badge badge-emerald" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
            STATUS: {ticket.bookingStatus}
          </span>
        </div>

        {/* QR Code + Trip Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 24, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Route</span>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {ticket.trip.sourceCity} ➔ {ticket.trip.destinationCity}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Departure (IST)</span>
                <div style={{ fontWeight: 600 }}>{formatDateTimeIST(ticket.trip.departureTime)}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Bus Fleet</span>
                <div style={{ fontWeight: 600 }}>{ticket.trip.busNumber} ({ticket.trip.busType})</div>
              </div>
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Boarding Point</span>
              <div style={{ fontWeight: 600 }}>{ticket.boardingPoint?.stopName} ({ticket.boardingPoint?.landmark || 'Terminal'})</div>
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Dropping Point</span>
              <div style={{ fontWeight: 600 }}>{ticket.droppingPoint?.stopName}</div>
            </div>
          </div>

          {/* QR Code View */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#fff', padding: 16, borderRadius: 16 }}>
            <QRCodeTicket pnr={ticket.pnr} busNumber={ticket.trip.busNumber} seatCount={ticket.passengers.length} />
            <span style={{ fontSize: '0.7rem', color: '#0f172a', fontWeight: 700, marginTop: 8 }}>SCAN FOR BOARDING</span>
          </div>
        </div>

        {/* Driver Privacy Card */}
        <div style={{ padding: 16, borderRadius: 12, background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>ASSIGNED DRIVER INFORMATION</span>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{ticket.trip.driver.fullName}</div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>DRIVER CONTACT</span>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              {ticket.trip.driver.phone}
            </div>
          </div>
        </div>

        {/* Passenger List */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>Confirmed Passengers ({ticket.passengers.length})</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-surface-border)', textAlign: 'left', color: 'var(--color-text-muted)' }}>
                <th style={{ padding: 8 }}>Seat #</th>
                <th style={{ padding: 8 }}>Passenger Name</th>
                <th style={{ padding: 8 }}>Age</th>
                <th style={{ padding: 8 }}>Gender</th>
              </tr>
            </thead>
            <tbody>
              {ticket.passengers.map((p: any, idx: number) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: 8, fontWeight: 700, color: '#38bdf8' }}>{p.seatNumber}</td>
                  <td style={{ padding: 8, fontWeight: 600 }}>{p.passengerName}</td>
                  <td style={{ padding: 8 }}>{p.age} yrs</td>
                  <td style={{ padding: 8 }}>{p.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
