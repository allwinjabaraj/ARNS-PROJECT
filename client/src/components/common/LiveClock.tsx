import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { formatLiveClockIST } from '../../utils/time.utils';

export const LiveClock: React.FC = () => {
  const [timeString, setTimeString] = useState<string>(() => formatLiveClockIST(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeString(formatLiveClockIST(new Date()));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 14px',
        borderRadius: 20,
        background: 'rgba(15, 23, 42, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
        fontSize: '0.85rem',
        fontWeight: 600,
        color: '#e2e8f0',
        fontFamily: 'monospace, monospace',
      }}
      title="ARNS Travels Production Real-World Business Clock (IST)"
    >
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Clock size={14} style={{ color: '#38bdf8' }} />
        <span
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: '#10b981',
            boxShadow: '0 0 6px #10b981',
          }}
        />
      </div>
      <span style={{ letterSpacing: '0.5px' }}>{timeString}</span>
      <span
        style={{
          fontSize: '0.65rem',
          padding: '2px 6px',
          borderRadius: 4,
          background: 'rgba(56, 189, 248, 0.15)',
          color: '#38bdf8',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          fontWeight: 700,
          letterSpacing: '0.5px',
        }}
      >
        IST
      </span>
    </div>
  );
};
