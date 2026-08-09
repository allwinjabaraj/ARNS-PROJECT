import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { QRCodeTicket } from '../components/ticket/QRCodeTicket';
import { downloadPDFTicket } from '../components/ticket/PDFTicketGenerator';
import { CheckCircle2, Download, Clock, Phone, UserCheck, ShieldCheck } from 'lucide-react';

interface TicketViewPageProps {
  pnr: string;
  onBackToHome: () => void;
}

export const TicketViewPage: React.FC<TicketViewPageProps> = ({ pnr, onBackToHome }) => {
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTicket = async () => {
    setLoading(true);
    const res = await apiRequest<any>(`/bookings/${pnr}`);
    if (res.success && res.data) {
      setTicket(res.data);
    } else {
      setError(res.message || 'Could not retrieve ticket details');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTicket();
  }, [pnr]);

  if (loading) return <p style={{ color: 'var(--color-text-muted)', padding: 40 }}>Retrieving confirmed ticket details...</p>;
  if (error || !ticket) return <p style={{ color: '#fb7185', padding: 40 }}>{error || 'Ticket not found'}</p>;

  const depStr = new Date(ticket.trip.departureTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const arrStr = new Date(ticket.trip.arrivalTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 900, margin: '0 auto', width: '100%' }}>
      {/* Top Banner */}
      <div className="glass-card" style={{ padding: '32px 40px', background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(19,25,39,0.9))', border: '1px solid rgba(16,185,129,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: 12, borderRadius: '50%' }}>
              <CheckCircle2 size={36} color="#34d399" />
            </div>
            <div>
              <span className="badge badge-emerald">BOOKING CONFIRMED</span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 4 }}>E-Ticket & Boarding Pass Issued</h2>
            </div>
          </div>

          <button onClick={() => downloadPDFTicket(ticket)} className="btn-primary" style={{ padding: '12px 24px' }}>
            <Download size={18} /> Download PDF Ticket
          </button>
        </div>
      </div>

      {/* Main Ticket Layout */}
      <div className="glass-card" style={{ padding: 36, display: 'flex', flexDirection: 'column', gap: 28 }}>
        {/* PNR & QR Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 24 }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)', fontWeight: 600 }}>PNR NUMBER</span>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, letterSpacing: '0.05em', color: '#3b82f6', fontFamily: 'monospace' }}>
              {ticket.pnr}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              Issued On: {new Date(ticket.createdAt).toLocaleString('en-IN')}
            </span>
          </div>

          {/* QR Component */}
          <QRCodeTicket pnr={ticket.pnr} busNumber={ticket.trip.busNumber} seatCount={ticket.passengers.length} />
        </div>

        {/* Route & Times */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, padding: 20, borderRadius: 16, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>DEPARTURE</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: 2 }}>{ticket.trip.sourceCity}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{depStr}</div>
            <div style={{ fontSize: '0.8rem', color: '#34d399', marginTop: 4 }}>Stop: {ticket.boardingPoint.stopName}</div>
          </div>

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> {Math.floor(ticket.trip.durationMinutes / 60)}h {ticket.trip.durationMinutes % 60}m Duration
            </span>
            <div style={{ width: 120, height: 2, background: 'var(--color-primary)', margin: '8px 0' }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Bus: {ticket.trip.busNumber}</span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>ARRIVAL</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: 2 }}>{ticket.trip.destinationCity}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{arrStr}</div>
            <div style={{ fontSize: '0.8rem', color: '#fb7185', marginTop: 4 }}>Drop: {ticket.droppingPoint.stopName}</div>
          </div>
        </div>

        {/* 2-Hour Driver Contact Privacy Disclosure */}
        <div style={{ padding: 16, borderRadius: 12, background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.3)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Phone size={20} color="#c4b5fd" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#c4b5fd' }}>
              Driver Contact Details: {ticket.trip.driver.fullName} ({ticket.trip.driver.phone})
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
              {ticket.trip.driver.isPhoneVisible
                ? '🔒 Verified Ticket Holder Access: Driver phone is unlocked (Within 2h before departure window).'
                : '🔒 Driver phone number unlocks automatically 2 hours prior to bus departure time.'}
            </div>
          </div>
        </div>

        {/* Passenger Manifest */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserCheck size={18} color="#3b82f6" /> Confirmed Seats & Passengers
          </h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--color-surface-border)', color: 'var(--color-text-dim)' }}>
                <th style={{ padding: '12px 16px' }}>Seat Number</th>
                <th style={{ padding: '12px 16px' }}>Passenger Name</th>
                <th style={{ padding: '12px 16px' }}>Age</th>
                <th style={{ padding: '12px 16px' }}>Gender</th>
              </tr>
            </thead>
            <tbody>
              {ticket.passengers.map((p: any, idx: number) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-emerald">{p.seatNumber}</span></td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{p.passengerName}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{p.age}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{p.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-surface-border)', paddingTop: 20 }}>
          <button onClick={onBackToHome} style={{ padding: '10px 20px', borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>
            Back to Home Search
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>
            <ShieldCheck size={16} color="#34d399" /> Official ARNS Travels Electronic Ticket
          </div>
        </div>
      </div>
    </div>
  );
};
