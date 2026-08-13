import React, { useState } from 'react';
import { apiRequest } from '../services/api';
import { ArrowLeft, UserCheck, AlertCircle, CreditCard } from 'lucide-react';

interface CheckoutPageProps {
  tripId?: string;
  tripData: any;
  selectedSeats: any[];
  boardingPointId: string;
  droppingPointId: string;
  onBack: () => void;
  onBookingConfirmed: (pnr: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  tripData,
  selectedSeats,
  boardingPointId,
  droppingPointId,
  onBack,
  onBookingConfirmed,
}) => {
  const [passengers, setPassengers] = useState(
    selectedSeats.map((seat) => ({
      seatId: seat.id,
      seatNumber: seat.seatNumber,
      passengerName: '',
      age: 25,
      gender: 'MALE',
    }))
  );

  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'UPI' | 'NET_BANKING'>('CARD');
  const [cardHolder, setCardHolder] = useState('Sundar Raj');
  const [cardNumber, setCardNumber] = useState('4111222233334444');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalFare = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handlePassengerChange = (index: number, field: string, value: any) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const handleConfirmCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Validate passenger details
    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].passengerName.trim()) {
        setErrorMsg(`Please enter full name for passenger on Seat ${passengers[i].seatNumber}`);
        return;
      }
    }

    setIsSubmitting(true);

    const payload = {
      tripId: tripData.id || tripData.tripId,
      boardingPointId,
      droppingPointId,
      seatIds: selectedSeats.map((s) => s.id),
      passengers: passengers.map((p) => ({
        seatId: p.seatId,
        passengerName: p.passengerName,
        age: Number(p.age),
        gender: p.gender,
      })),
      paymentSimulation: {
        paymentMethod,
        cardHolderName: cardHolder,
        cardNumber,
      },
    };

    const res = await apiRequest<any>('/bookings/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (res.success && res.data) {
      onBookingConfirmed(res.data.pnr);
    } else {
      setErrorMsg(res.message || 'Checkout payment failed. Please try again.');
    }
  };

  const boardingStop = tripData?.route?.boardingPoints?.find((b: any) => b.id === boardingPointId);
  const droppingStop = tripData?.route?.droppingPoints?.find((d: any) => d.id === droppingPointId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 900, margin: '0 auto' }}>
      <button
        onClick={onBack}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', width: 'fit-content' }}
      >
        <ArrowLeft size={16} /> Back to Seat Selection
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Form Column */}
        <form onSubmit={handleConfirmCheckout} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Passenger Information */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserCheck size={20} color="#3b82f6" /> Passenger Details ({selectedSeats.length})
            </h3>

            {errorMsg && (
              <div style={{ padding: 12, borderRadius: 8, background: 'rgba(244,63,94,0.15)', color: '#fb7185', fontSize: '0.85rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={16} /> {errorMsg}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {passengers.map((p, idx) => (
                <div key={p.seatId} style={{ padding: 16, borderRadius: 12, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontWeight: 700, color: '#3b82f6' }}>
                    <span>Passenger #{idx + 1}</span>
                    <span className="badge badge-emerald">Seat {p.seatNumber}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Full Name</label>
                      <input
                        required
                        type="text"
                        value={p.passengerName}
                        onChange={(e) => handlePassengerChange(idx, 'passengerName', e.target.value)}
                        placeholder="e.g. Sundar Raj"
                        style={{ width: '100%', padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.6)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Age</label>
                      <input
                        required
                        type="number"
                        min={1}
                        max={120}
                        value={p.age}
                        onChange={(e) => handlePassengerChange(idx, 'age', e.target.value)}
                        style={{ width: '100%', padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.6)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Gender</label>
                      <select
                        value={p.gender}
                        onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                        style={{ width: '100%', padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.6)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={20} color="#10b981" /> Instant Mock Payment Gateway
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: `2px solid ${paymentMethod === 'CARD' ? '#3b82f6' : 'var(--color-surface-border)'}`,
                  background: paymentMethod === 'CARD' ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                }}
              >
                Credit / Debit Card
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: `2px solid ${paymentMethod === 'UPI' ? '#3b82f6' : 'var(--color-surface-border)'}`,
                  background: paymentMethod === 'UPI' ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                }}
              >
                GPay / PhonePe UPI
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('NET_BANKING')}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: `2px solid ${paymentMethod === 'NET_BANKING' ? '#3b82f6' : 'var(--color-surface-border)'}`,
                  background: paymentMethod === 'NET_BANKING' ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                }}
              >
                Net Banking
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Card Holder Name</label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  style={{ width: '100%', padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.6)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Card Number (Demo Mock)</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  style={{ width: '100%', padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.6)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                />
              </div>
            </div>

            <button
              disabled={isSubmitting}
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: '1rem', marginTop: 20 }}
            >
              {isSubmitting ? 'Processing Payment...' : `Pay ₹ ${totalFare.toLocaleString('en-IN')} & Confirm Ticket`}
            </button>
          </div>
        </form>

        {/* Right Summary Sidebar */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 12 }}>
            Booking Summary
          </h4>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Route</span>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', marginTop: 2 }}>
              {tripData?.route?.sourceCity} ➔ {tripData?.route?.destinationCity}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Bus Fleet</span>
            <div style={{ fontWeight: 600 }}>
              {tripData?.bus?.busNumber} ({tripData?.bus?.busType?.replace(/_/g, ' ')})
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Boarding Stop</span>
            <div style={{ fontWeight: 600 }}>{boardingStop?.stopName || 'Main Station'}</div>
          </div>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Dropping Stop</span>
            <div style={{ fontWeight: 600 }}>{droppingStop?.stopName || 'City Destination'}</div>
          </div>

          <div style={{ borderTop: '1px dashed var(--color-surface-border)', paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Selected Seats ({selectedSeats.length})</span>
              <span style={{ fontWeight: 700 }}>{selectedSeats.map((s) => s.seatNumber).join(', ')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 900, color: '#34d399', marginTop: 12 }}>
              <span>Total Payable</span>
              <span>₹ {totalFare.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
