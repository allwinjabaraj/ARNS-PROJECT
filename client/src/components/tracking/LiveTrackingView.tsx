import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { Clock, Gauge, ArrowRight, Shield } from 'lucide-react';

interface LiveTrackingViewProps {
  tripId: string;
  onClose?: () => void;
}

export const LiveTrackingView: React.FC<LiveTrackingViewProps> = ({ tripId, onClose }) => {
  const [tracking, setTracking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTracking = async () => {
    setLoading(true);
    const res = await apiRequest<any>(`/trips/${tripId}/tracking`);
    if (res.success && res.data) {
      setTracking(res.data);
    } else {
      setError(res.message || 'Could not fetch tracking simulation');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTracking();
    const interval = setInterval(fetchTracking, 15000); // Auto-refresh progress every 15s
    return () => clearInterval(interval);
  }, [tripId]);

  if (loading) return <p style={{ color: 'var(--color-text-muted)', padding: 32 }}>Connecting to trip tracker...</p>;
  if (error || !tracking) return <p style={{ color: '#fb7185', padding: 32 }}>{error || 'Tracking data unavailable'}</p>;

  const getStatusBadge = () => {
    switch (tracking.status) {
      case 'ON_GOING':
        return <span className="badge badge-emerald">ON GOING IN-TRANSIT</span>;
      case 'SCHEDULED':
        return <span className="badge badge-amber">SCHEDULED DEPARTURE</span>;
      case 'COMPLETED':
        return <span className="badge badge-emerald">JOURNEY COMPLETED</span>;
      default:
        return <span className="badge badge-rose">CANCELLED</span>;
    }
  };

  return (
    <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            {getStatusBadge()}
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontFamily: 'monospace' }}>
              BUS #{tracking.busNumber} ({tracking.busType.replace(/_/g, ' ')})
            </span>
          </div>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
            {tracking.sourceCity} <ArrowRight size={20} color="#94a3b8" /> {tracking.destinationCity}
          </h3>
        </div>

        {onClose && (
          <button onClick={onClose} style={{ padding: '6px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.85rem' }}>
            Close
          </button>
        )}
      </div>

      {/* Progress Bar Container */}
      <div style={{ background: 'var(--color-surface)', padding: 24, borderRadius: 16, border: '1px solid var(--color-surface-border)', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Simulated Progress: {tracking.progressPercentage}%</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Clock size={16} color="#3b82f6" /> {tracking.estimatedMinutesRemaining} mins remaining
          </span>
        </div>

        {/* Bar */}
        <div style={{ width: '100%', height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden' }}>
          <div
            style={{
              width: `${tracking.progressPercentage}%`,
              height: '100%',
              borderRadius: 6,
              background: 'linear-gradient(90deg, #3b82f6, #10b981)',
              transition: 'width 0.5s ease'
            }}
          />
        </div>

        {/* Checkpoint Indicators */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 8 }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: 14, borderRadius: 10, border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', fontWeight: 600 }}>CURRENT CHECKPOINT</span>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 2, color: '#60a5fa' }}>{tracking.currentCheckpoint}</div>
          </div>

          <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: 14, borderRadius: 10, border: '1px solid rgba(139, 92, 246, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', fontWeight: 600 }}>NEXT STOP</span>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 2, color: '#c4b5fd' }}>{tracking.nextCheckpoint}</div>
          </div>

          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: 14, borderRadius: 10, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', fontWeight: 600 }}>CRUISE SPEED</span>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 2, color: '#34d399', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Gauge size={16} /> {tracking.simulatedSpeedKmH} km/h avg
            </div>
          </div>
        </div>
      </div>

      {/* Simulation Disclaimer Note */}
      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
        <Shield size={16} color="#8b5cf6" />
        <span>This is a simulated journey tracker calculated dynamically from departure/arrival schedule timestamps. No external hardware GPS is utilized.</span>
      </div>
    </div>
  );
};
