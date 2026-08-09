import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { TrendingUp, IndianRupee, Ticket, Users, PieChart, Navigation, Bus, RefreshCw } from 'lucide-react';

export const AdminAnalyticsView: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    const res = await apiRequest<any>('/admin/analytics');
    if (res.success && res.data) {
      setMetrics(res.data);
    } else {
      setError(res.message || 'Failed to load analytics metrics');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <p style={{ color: 'var(--color-text-muted)', padding: 32 }}>Calculating real-time database analytics...</p>;
  if (error || !metrics) return <p style={{ color: '#fb7185', padding: 32 }}>{error || 'Analytics data unavailable'}</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Platform Revenue & Occupancy Analytics</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Real-time database aggregated metrics, booking trends, and route performance.</p>
        </div>
        <button onClick={fetchAnalytics} style={{ padding: '8px 16px', borderRadius: 8, background: 'var(--color-surface)', color: '#fff', border: '1px solid var(--color-surface-border)', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
          <RefreshCw size={14} /> Refresh Metrics
        </button>
      </div>

      {/* KPI Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
        {/* Card 1: Total Revenue */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>TOTAL REVENUE</span>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: 8, borderRadius: 10 }}>
              <TrendingUp size={20} color="#34d399" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#34d399', display: 'flex', alignItems: 'center' }}>
            <IndianRupee size={22} /> {metrics.totalRevenue.toLocaleString('en-IN')}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>Settled confirmed tickets</span>
        </div>

        {/* Card 2: Total Bookings */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>CONFIRMED BOOKINGS</span>
            <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: 8, borderRadius: 10 }}>
              <Ticket size={20} color="#3b82f6" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900 }}>{metrics.totalBookingsCount}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>Issued E-Tickets</span>
        </div>

        {/* Card 3: Overall Occupancy */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>OVERALL OCCUPANCY</span>
            <div style={{ background: 'rgba(139, 92, 246, 0.15)', padding: 8, borderRadius: 10 }}>
              <PieChart size={20} color="#8b5cf6" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#c4b5fd' }}>{metrics.overallOccupancyPercentage}%</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>Average fleet load factor</span>
        </div>

        {/* Card 4: Total Passengers */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>TOTAL PASSENGERS</span>
            <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: 8, borderRadius: 10 }}>
              <Users size={20} color="#fbbf24" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900 }}>{metrics.totalConfirmedPassengers}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>Confirmed seat allocations</span>
        </div>
      </div>

      {/* Grid: Route Revenue Table + Bus Type Occupancy */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, alignItems: 'start' }}>
        {/* Route Revenue Breakdown */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Navigation size={18} color="#3b82f6" /> Top Performing Routes by Revenue
          </h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-surface-border)', color: 'var(--color-text-dim)' }}>
                <th style={{ padding: '10px 12px' }}>Route</th>
                <th style={{ padding: '10px 12px' }}>Trips</th>
                <th style={{ padding: '10px 12px' }}>Passengers</th>
                <th style={{ padding: '10px 12px', textAlign: 'right' }}>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {metrics.routePerformance.map((r: any) => (
                <tr key={r.routeId} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                  <td style={{ padding: '12px', fontWeight: 600 }}>{r.routeName}</td>
                  <td style={{ padding: '12px', color: 'var(--color-text-muted)' }}>{r.totalTrips}</td>
                  <td style={{ padding: '12px', color: 'var(--color-text-muted)' }}>{r.bookedPassengers}</td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: 700, color: '#34d399' }}>
                    ₹{r.totalRevenue.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bus Type Occupancy Breakdown */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bus size={18} color="#8b5cf6" /> Occupancy by Bus Type
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {metrics.busTypeOccupancy.map((b: any) => (
              <div key={b.busType} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ fontWeight: 600 }}>{b.busType.replace(/_/g, ' ')}</span>
                  <span style={{ fontWeight: 700, color: '#c4b5fd' }}>{b.occupancyRatePercentage}%</span>
                </div>
                <div style={{ width: '100%', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                  <div style={{ width: `${b.occupancyRatePercentage}%`, height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #8b5cf6, #3b82f6)' }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>
                  {b.bookedPassengers} / {b.totalCapacity} seats filled
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
