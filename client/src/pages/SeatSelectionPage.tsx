import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { SeatPicker, SeatItem } from '../components/seat-picker/SeatPicker';
import { ArrowLeft, Clock, IndianRupee, ShieldCheck, Lock, CreditCard } from 'lucide-react';

interface SeatSelectionPageProps {
  tripId: string;
  onBack: () => void;
  onProceedToCheckout?: (seats: any[], boardingId: string, droppingId: string, tripData: any) => void;
}

export const SeatSelectionPageWithProceed: React.FC<SeatSelectionPageProps> = ({
  tripId,
  onBack,
  onProceedToCheckout,
}) => {
  const [tripData, setTripData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lockMsg, setLockMsg] = useState('');

  // Selected State
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [selectedBoardingId, setSelectedBoardingId] = useState<string>('');
  const [selectedDroppingId, setSelectedDroppingId] = useState<string>('');

  // Lock Countdown Timer
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);

  const fetchSeatMap = async () => {
    setLoading(true);
    const res = await apiRequest<any>(`/trips/${tripId}/seats`);
    if (res.success && res.data) {
      setTripData(res.data);
      if (res.data.route.boardingPoints.length > 0) {
        setSelectedBoardingId(res.data.route.boardingPoints[0].id);
      }
      if (res.data.route.droppingPoints.length > 0) {
        setSelectedDroppingId(res.data.route.droppingPoints[0].id);
      }

      // Check if user already holds seats
      const myLockedSeats = res.data.seats.filter((s: any) => s.status === 'LOCKED_BY_ME');
      if (myLockedSeats.length > 0) {
        setSelectedSeatIds(myLockedSeats.map((s: any) => s.id));
        setTimerSeconds(600); // 10 minutes
      }
    } else {
      setError(res.message || 'Failed to load seat layout');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSeatMap();
  }, [tripId]);

  // Countdown timer effect
  useEffect(() => {
    if (timerSeconds === null || timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const handleToggleSeat = (seat: SeatItem) => {
    if (seat.status === 'BOOKED' || seat.status === 'LOCKED_BY_OTHER') return;

    if (selectedSeatIds.includes(seat.id)) {
      setSelectedSeatIds(selectedSeatIds.filter((id) => id !== seat.id));
    } else {
      if (selectedSeatIds.length >= 6) {
        alert('You can select a maximum of 6 seats per booking.');
        return;
      }
      setSelectedSeatIds([...selectedSeatIds, seat.id]);
    }
  };

  const handleLockSeats = async () => {
    if (selectedSeatIds.length === 0) {
      alert('Please select at least 1 seat.');
      return;
    }
    setLockMsg('');

    const res = await apiRequest('/locks/hold', {
      method: 'POST',
      body: JSON.stringify({ tripId, seatIds: selectedSeatIds }),
    });

    if (res.success) {
      setTimerSeconds(600); // 10 minutes timer
      setLockMsg('Seats successfully held for 10 minutes!');
      fetchSeatMap();
    } else {
      alert(res.message || 'Could not lock selected seats. They may have been taken by another passenger.');
      fetchSeatMap();
    }
  };

  const handleReleaseSeats = async () => {
    await apiRequest('/locks/release', {
      method: 'POST',
      body: JSON.stringify({ tripId }),
    });
    setSelectedSeatIds([]);
    setTimerSeconds(null);
    setLockMsg('Seats released.');
    fetchSeatMap();
  };

  if (loading) return <p style={{ color: 'var(--color-text-muted)', padding: 40 }}>Loading seat layout canvas...</p>;
  if (error || !tripData) return <p style={{ color: '#fb7185', padding: 40 }}>{error || 'Trip data unavailable'}</p>;

  const selectedSeatsObj = tripData.seats.filter((s: any) => selectedSeatIds.includes(s.id));
  const totalAmount = selectedSeatsObj.reduce((sum: number, s: any) => sum + s.price, 0);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={onBack} style={{ padding: 10, borderRadius: 10, background: 'var(--color-surface)', color: '#fff', border: '1px solid var(--color-surface-border)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{tripData.route.sourceCity} ➔ {tripData.route.destinationCity}</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            {tripData.bus.busNumber} ({tripData.bus.busType.replace(/_/g, ' ')}) | Departure: {new Date(tripData.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Lock Expiry Timer Card */}
      {timerSeconds !== null && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px',
          borderRadius: 14, background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.4)', color: '#fbbf24'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Clock size={20} />
            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Seats Temporarily Held Server-Side!</span>
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'monospace' }}>
            {formatTimer(timerSeconds)}
          </div>
        </div>
      )}

      {/* Main Grid: Interactive Seat Picker + Summary Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28, alignItems: 'start' }}>
        {/* Interactive 2D Seat Picker */}
        <div>
          <SeatPicker
            busType={tripData.bus.busType}
            seats={tripData.seats}
            selectedSeatIds={selectedSeatIds}
            onToggleSeat={handleToggleSeat}
          />
        </div>

        {/* Summary Sidebar */}
        <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 12 }}>
            Booking Summary
          </h3>

          {/* Boarding Point */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>Select Boarding Point</label>
            <select
              value={selectedBoardingId}
              onChange={(e) => setSelectedBoardingId(e.target.value)}
              style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
            >
              {tripData.route.boardingPoints.map((bp: any) => (
                <option key={bp.id} value={bp.id}>{bp.stopName} ({bp.landmark || 'Main Gate'})</option>
              ))}
            </select>
          </div>

          {/* Dropping Point */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>Select Dropping Point</label>
            <select
              value={selectedDroppingId}
              onChange={(e) => setSelectedDroppingId(e.target.value)}
              style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
            >
              {tripData.route.droppingPoints.map((dp: any) => (
                <option key={dp.id} value={dp.id}>{dp.stopName} ({dp.landmark || 'Main Gate'})</option>
              ))}
            </select>
          </div>

          {/* Selected Seats List */}
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Selected Seats ({selectedSeatIds.length})</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {selectedSeatsObj.length === 0 ? (
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)' }}>No seats selected yet</span>
              ) : (
                selectedSeatsObj.map((s: any) => (
                  <span key={s.id} className="badge badge-emerald" style={{ padding: '6px 12px' }}>
                    {s.seatNumber} (₹{s.price})
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Total Fare */}
          <div style={{ borderTop: '1px solid var(--color-surface-border)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1rem', color: 'var(--color-text-muted)' }}>Total Payable</span>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399', display: 'flex', alignItems: 'center' }}>
              <IndianRupee size={20} /> {totalAmount}
            </span>
          </div>

          {lockMsg && <div style={{ fontSize: '0.85rem', color: '#34d399' }}>{lockMsg}</div>}

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {timerSeconds === null ? (
              <button
                disabled={selectedSeatIds.length === 0}
                onClick={handleLockSeats}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', opacity: selectedSeatIds.length === 0 ? 0.5 : 1 }}
              >
                <Lock size={18} /> Hold & Lock Seats (10 Mins)
              </button>
            ) : (
              <>
                {onProceedToCheckout && (
                  <button
                    onClick={() => onProceedToCheckout(selectedSeatsObj, selectedBoardingId, selectedDroppingId, tripData)}
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #10b981, #059669)' }}
                  >
                    <CreditCard size={18} /> Proceed to Passenger Checkout
                  </button>
                )}

                <button
                  onClick={handleReleaseSeats}
                  style={{ width: '100%', padding: 12, borderRadius: 10, background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185', border: '1px solid rgba(244, 63, 94, 0.3)', fontWeight: 600 }}
                >
                  Release Held Seats
                </button>
              </>
            )}
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <ShieldCheck size={14} color="#34d399" /> Server-side concurrency protected locking
          </div>
        </div>
      </div>
    </div>
  );
};

export const SeatSelectionPage = SeatSelectionPageWithProceed;
