import React, { useState } from 'react';
import { IndianRupee, Check, Lock, UserCheck } from 'lucide-react';

export interface SeatItem {
  id: string;
  seatNumber: string;
  deck: 'LOWER' | 'UPPER';
  seatType: 'WINDOW' | 'AISLE' | 'SINGLE_SLEEPER' | 'DOUBLE_SLEEPER';
  price: number;
  status: 'AVAILABLE' | 'LOCKED_BY_ME' | 'LOCKED_BY_OTHER' | 'BOOKED';
  lockExpiresAt?: string;
}

interface SeatPickerProps {
  busType: string;
  seats: SeatItem[];
  selectedSeatIds: string[];
  onToggleSeat: (seat: SeatItem) => void;
}

export const SeatPicker: React.FC<SeatPickerProps> = ({
  busType,
  seats,
  selectedSeatIds,
  onToggleSeat,
}) => {
  const [activeDeck, setActiveDeck] = useState<'LOWER' | 'UPPER'>('LOWER');
  const isSleeper = busType.includes('SLEEPER');

  const lowerSeats = seats.filter((s) => s.deck === 'LOWER');
  const upperSeats = seats.filter((s) => s.deck === 'UPPER');
  const activeDeckSeats = activeDeck === 'LOWER' ? lowerSeats : upperSeats;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Legend Header */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'center',
        padding: '12px 20px', borderRadius: 12, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', fontSize: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, border: '2px solid #3b82f6', background: 'transparent' }} />
          <span>Available</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, background: '#3b82f6', boxShadow: '0 0 10px rgba(59,130,246,0.6)' }} />
          <span style={{ color: '#3b82f6', fontWeight: 600 }}>Selected</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, background: 'rgba(245,158,11,0.2)', border: '1px solid #f59e0b' }} />
          <span style={{ color: '#f59e0b' }}>Held by another (Locked)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, background: 'rgba(244,63,94,0.2)', border: '1px solid #f43f5e' }} />
          <span style={{ color: '#f43f5e' }}>Booked</span>
        </div>
      </div>

      {/* Deck Selector Tabs (If Sleeper) */}
      {isSleeper && upperSeats.length > 0 && (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button
            onClick={() => setActiveDeck('LOWER')}
            style={{
              padding: '10px 24px', borderRadius: 10, fontWeight: 600, fontSize: '0.9rem',
              background: activeDeck === 'LOWER' ? 'var(--color-primary)' : 'var(--color-surface)',
              color: '#fff', border: '1px solid var(--color-surface-border)'
            }}
          >
            Lower Deck ({lowerSeats.length} Berths)
          </button>
          <button
            onClick={() => setActiveDeck('UPPER')}
            style={{
              padding: '10px 24px', borderRadius: 10, fontWeight: 600, fontSize: '0.9rem',
              background: activeDeck === 'UPPER' ? 'var(--color-primary)' : 'var(--color-surface)',
              color: '#fff', border: '1px solid var(--color-surface-border)'
            }}
          >
            Upper Deck ({upperSeats.length} Berths)
          </button>
        </div>
      )}

      {/* 2D Bus Layout Canvas Container */}
      <div className="glass-card" style={{ padding: 28, maxWidth: 600, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, paddingBottom: 12, borderBottom: '1px solid var(--color-surface-border)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)', fontWeight: 600 }}>FRONT / DRIVER CABIN</span>
          <span className="badge badge-emerald">{activeDeck} DECK</span>
        </div>

        {/* Seats Layout Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isSleeper ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)',
          gap: 16,
          justifyItems: 'center'
        }}>
          {activeDeckSeats.map((seat) => {
            const isSelected = selectedSeatIds.includes(seat.id);
            const isBooked = seat.status === 'BOOKED';
            const isLockedByOther = seat.status === 'LOCKED_BY_OTHER';
            const isDisabled = isBooked || isLockedByOther;

            let bgColor = 'rgba(19, 25, 39, 0.6)';
            let borderColor = 'rgba(255, 255, 255, 0.15)';
            let textColor = '#ffffff';

            if (isSelected) {
              bgColor = 'linear-gradient(135deg, #3b82f6, #8b5cf6)';
              borderColor = '#3b82f6';
              textColor = '#ffffff';
            } else if (isBooked) {
              bgColor = 'rgba(244, 63, 94, 0.15)';
              borderColor = 'rgba(244, 63, 94, 0.4)';
              textColor = '#fb7185';
            } else if (isLockedByOther) {
              bgColor = 'rgba(245, 158, 11, 0.15)';
              borderColor = 'rgba(245, 158, 11, 0.4)';
              textColor = '#fbbf24';
            }

            return (
              <button
                key={seat.id}
                disabled={isDisabled}
                onClick={() => onToggleSeat(seat)}
                style={{
                  width: isSleeper ? '100%' : '64px',
                  height: isSleeper ? '72px' : '64px',
                  borderRadius: 12,
                  background: bgColor,
                  border: `2px solid ${borderColor}`,
                  color: textColor,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  boxShadow: isSelected ? '0 0 16px rgba(59, 130, 246, 0.5)' : 'none',
                  opacity: isDisabled ? 0.65 : 1,
                }}
              >
                {isSelected ? (
                  <Check size={18} color="#fff" />
                ) : isBooked ? (
                  <UserCheck size={16} color="#fb7185" />
                ) : isLockedByOther ? (
                  <Lock size={16} color="#fbbf24" />
                ) : (
                  <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{seat.seatNumber}</span>
                )}

                <span style={{ fontSize: '0.7rem', marginTop: 2, opacity: 0.8, display: 'flex', alignItems: 'center' }}>
                  <IndianRupee size={10} /> {seat.price}
                </span>

                {isLockedByOther && (
                  <span style={{ position: 'absolute', top: 2, right: 4, fontSize: '0.55rem', fontWeight: 700, color: '#fbbf24' }}>
                    HELD
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
