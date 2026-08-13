import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LiveTrackingView } from '../components/tracking/LiveTrackingView';
import { formatDateTimeIST } from '../utils/time.utils';
import { Ticket, Calendar, ArrowRight, IndianRupee, Navigation, User, Edit3, XCircle } from 'lucide-react';

export interface PassengerProfileProps {
  onViewTicket: (pnr: string) => void;
}

export const PassengerProfile: React.FC<PassengerProfileProps> = ({ onViewTicket }) => {
  const { user, refreshUser } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Profile Form State
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  // Live Tracking Modal State
  const [activeTrackingTripId, setActiveTrackingTripId] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    const res = await apiRequest<any[]>('/bookings/my-bookings');
    if (res.success && res.data) {
      setBookings(res.data);
    } else {
      setError(res.message || 'Failed to load booking history');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');

    const res = await apiRequest('/passenger/profile', {
      method: 'PUT',
      body: JSON.stringify({ fullName, phone }),
    });

    if (res.success) {
      setProfileMsg('Profile updated successfully!');
      setShowEditProfile(false);
      refreshUser();
    } else {
      setProfileMsg(res.message || 'Profile update failed');
    }
  };

  const handleCancelTicket = async (bookingId: string, pnr: string) => {
    if (!confirm(`Are you sure you want to cancel ticket PNR ${pnr}? This will initiate a full refund.`)) return;

    const res = await apiRequest(`/passenger/bookings/${bookingId}/cancel`, {
      method: 'POST',
    });

    if (res.success) {
      alert('Ticket cancelled successfully! Refund initiated.');
      fetchBookings();
    } else {
      alert(res.message || 'Ticket cancellation failed.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* User Header Profile Card */}
      <div className="glass-card" style={{ padding: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', padding: 16, borderRadius: '50%' }}>
            <User size={32} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{user?.fullName}</h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', gap: 16, marginTop: 4 }}>
              <span>Email: {user?.email}</span>
              <span>Phone: {user?.phone}</span>
              <span className="badge badge-emerald">PASSENGER ACCOUNT</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setFullName(user?.fullName || '');
            setPhone(user?.phone || '');
            setShowEditProfile(true);
          }}
          style={{ padding: '10px 18px', borderRadius: 8, background: 'var(--color-surface)', color: '#fff', border: '1px solid var(--color-surface-border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600 }}
        >
          <Edit3 size={16} /> Edit Profile
        </button>
      </div>

      {profileMsg && <div style={{ padding: 12, borderRadius: 8, background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{profileMsg}</div>}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div className="glass-card" style={{ maxWidth: 440, width: '100%', padding: 32 }}>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 20 }}>Update Personal Profile</h4>
            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Full Name</label>
                <input required type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Phone Number (10 Digits)</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setShowEditProfile(false)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Tracking Modal */}
      {activeTrackingTripId && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div style={{ maxWidth: 720, width: '100%' }}>
            <LiveTrackingView tripId={activeTrackingTripId} onClose={() => setActiveTrackingTripId(null)} />
          </div>
        </div>
      )}

      {/* Booking History Section */}
      <div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 4 }}>My E-Tickets & Journeys</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
          Manage confirmed bookings, inspect historical tickets, track live bus simulation, or cancel upcoming tickets.
        </p>

        {loading ? (
          <p style={{ color: 'var(--color-text-muted)' }}>Loading booking history...</p>
        ) : error ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: '#fb7185' }}>{error}</div>
        ) : bookings.length === 0 ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No bookings found under your account. Search routes to book your first bus ticket!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.map((b) => {
              const isCancelled = b.bookingStatus === 'CANCELLED';
              const depDateStr = formatDateTimeIST(b.departureTime);
              const canCancel = !isCancelled && new Date() < new Date(b.departureTime);

              return (
                <div key={b.id} className="glass-card" style={{ padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className={isCancelled ? 'badge badge-rose' : 'badge badge-emerald'}>{b.pnr}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={12} /> {depDateStr}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                      {b.sourceCity} <ArrowRight size={16} color="#94a3b8" /> {b.destinationCity}
                    </h4>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                      Seats: <strong>{b.seatNumbers}</strong> ({b.passengerCount} passengers) | Bus: {b.busNumber}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: isCancelled ? '#fb7185' : '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                        <IndianRupee size={18} /> {b.totalAmount}
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isCancelled ? '#fb7185' : '#34d399' }}>
                        {isCancelled ? 'CANCELLED (REFUNDED)' : 'CONFIRMED'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      {!isCancelled && (
                        <button
                          onClick={() => setActiveTrackingTripId(b.tripId || b.id)}
                          style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', fontWeight: 600 }}
                        >
                          <Navigation size={14} /> Live Track
                        </button>
                      )}

                      <button onClick={() => onViewTicket(b.pnr)} className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
                        <Ticket size={16} /> View Ticket
                      </button>

                      {canCancel && (
                        <button
                          onClick={() => handleCancelTicket(b.id, b.pnr)}
                          style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(244,63,94,0.15)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.3)', fontSize: '0.85rem' }}
                          title="Cancel Ticket"
                        >
                          <XCircle size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
