import React, { useState } from 'react';
import { apiRequest } from '../services/api';
import { ArrowLeft, UserCheck, ShieldCheck, IndianRupee, AlertCircle, CreditCard } from 'lucide-react';

interface CheckoutPageProps {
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
  // Passenger state per seat
  const [passengers, setPassengers] = useState<
    Array<{ seatId: string; seatNumber: string; passengerName: string; age: number; gender: 'MALE' | 'FEMALE' | 'OTHER' }>
  >(
    selectedSeats.map((s) => ({
      seatId: s.id,
      seatNumber: s.seatNumber,
      passengerName: '',
      age: 25,
      gender: 'MALE',
    }))
  );

  const [paymentSimulation, setPaymentSimulation] = useState<'SUCCESS' | 'FAILURE'>('SUCCESS');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const boardingObj = tripData.route.boardingPoints.find((b: any) => b.id === boardingPointId) || tripData.route.boardingPoints[0];
  const droppingObj = tripData.route.droppingPoints.find((d: any) => d.id === droppingPointId) || tripData.route.droppingPoints[0];

  const handleInputChange = (index: number, field: string, value: any) => {
    const copy = [...passengers];
    (copy[index] as any)[field] = value;
    setPassengers(copy);
  };

  const handleCompleteCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const payload = {
      tripId: tripData.tripId,
      boardingPointId,
      droppingPointId,
      seatIds: selectedSeats.map((s) => s.id),
      passengers: passengers.map((p) => ({
        seatId: p.seatId,
        passengerName: p.passengerName,
        age: Number(p.age),
        gender: p.gender,
      })),
      paymentSimulation,
    };

    const res = await apiRequest<any>('/bookings/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (res.success && res.data) {
      onBookingConfirmed(res.data.pnr);
    } else {
      setErrorMsg(res.message || 'Payment simulation failed. Transaction aborted.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={onBack} style={{ padding: 10, borderRadius: 10, background: 'var(--color-surface)', color: '#fff', border: '1px solid var(--color-surface-border)' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Checkout & Passenger Details</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Fill in passenger information to issue confirmed PNR e-tickets.</p>
        </div>
      </div>

      {errorMsg && (
        <div style={{ padding: 16, borderRadius: 12, background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#fb7185', display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertCircle size={20} />
          <div>{errorMsg}</div>
        </div>
      )}

      <form onSubmit={handleCompleteCheckout} style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
        {/* Left Column: Passenger Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {passengers.map((p, idx) => (
            <div key={p.seatId} className="glass-card" style={{ padding: 24 }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <UserCheck size={18} color="#3b82f6" /> Passenger {idx + 1} - Seat <span className="badge badge-emerald">{p.seatNumber}</span>
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Full Name</label>
                  <input
                    required
                    type="text"
                    value={p.passengerName}
                    onChange={(e) => handleInputChange(idx, 'passengerName', e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Age</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={120}
                    value={p.age}
                    onChange={(e) => handleInputChange(idx, 'age', e.target.value)}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Gender</label>
                  <select
                    value={p.gender}
                    onChange={(e) => handleInputChange(idx, 'gender', e.target.value)}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
            </div>
          ))}

          {/* Mock Payment Simulation Selector */}
          <div className="glass-card" style={{ padding: 24, border: '1px solid var(--color-primary-glow)' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              <CreditCard size={20} color="#8b5cf6" /> Mock Payment Gateway Simulation
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>
              Choose simulation behavior to verify server-side transaction success & rollback on failure.
            </p>

            <div style={{ display: 'flex', gap: 16 }}>
              <label style={{
                flex: 1, padding: 14, borderRadius: 10, border: `2px solid ${paymentSimulation === 'SUCCESS' ? '#10b981' : 'var(--color-surface-border)'}`,
                background: paymentSimulation === 'SUCCESS' ? 'rgba(16, 185, 129, 0.1)' : 'var(--color-surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10
              }}>
                <input type="radio" name="mockPayment" checked={paymentSimulation === 'SUCCESS'} onChange={() => setPaymentSimulation('SUCCESS')} />
                <div>
                  <div style={{ fontWeight: 700, color: '#34d399', fontSize: '0.9rem' }}>Simulate Success</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>Issue PNR & confirm ticket</div>
                </div>
              </label>

              <label style={{
                flex: 1, padding: 14, borderRadius: 10, border: `2px solid ${paymentSimulation === 'FAILURE' ? '#f43f5e' : 'var(--color-surface-border)'}`,
                background: paymentSimulation === 'FAILURE' ? 'rgba(244, 63, 94, 0.1)' : 'var(--color-surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10
              }}>
                <input type="radio" name="mockPayment" checked={paymentSimulation === 'FAILURE'} onChange={() => setPaymentSimulation('FAILURE')} />
                <div>
                  <div style={{ fontWeight: 700, color: '#fb7185', fontSize: '0.9rem' }}>Simulate Decline</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>Test failure rollback</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Fare & Stop Breakdown */}
        <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 12 }}>
            Fare Breakdown
          </h3>

          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Selected Route</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 2 }}>{tripData.route.sourceCity} ➔ {tripData.route.destinationCity}</div>
          </div>

          <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--color-surface)', padding: 12, borderRadius: 8 }}>
            <div><strong>Boarding:</strong> {boardingObj?.stopName} ({boardingObj?.landmark || 'Main Gate'})</div>
            <div><strong>Dropping:</strong> {droppingObj?.stopName} ({droppingObj?.landmark || 'Main Gate'})</div>
          </div>

          <div style={{ borderTop: '1px solid var(--color-surface-border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {selectedSeats.map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                <span>Seat {s.seatNumber} ({s.seatType.replace(/_/g, ' ')})</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>₹{s.price}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--color-surface-border)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total Payable</span>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399', display: 'flex', alignItems: 'center' }}>
              <IndianRupee size={22} /> {totalAmount}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', height: 48, marginTop: 8 }}
          >
            {isSubmitting ? 'Processing Transaction...' : `Pay ₹${totalAmount} & Issue PNR`}
          </button>

          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <ShieldCheck size={14} color="#34d399" /> Server-side fare recalculation & validation
          </div>
        </div>
      </form>
    </div>
  );
};
