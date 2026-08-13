import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { TrendingUp, IndianRupee, Ticket, PieChart, Navigation, Bus, RefreshCw, Activity } from 'lucide-react';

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

  if (loading) return <p style={{ color: 'var(--color-text-muted)', padding: 32 }}>Calculating real-time production database analytics...</p>;
  if (error || !metrics) return <p style={{ color: '#fb7185', padding: 32 }}>{error || 'Analytics data unavailable'}</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Production Operational & Revenue Analytics</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Real-time aggregated metrics, operational fleet status, occupancy levels, and route performance.
          </p>
        </div>
        <button
          onClick={fetchAnalytics}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            background: 'var(--color-surface)',
            color: '#fff',
            border: '1px solid var(--color-surface-border)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={14} /> Refresh Metrics
        </button>
      </div>

      {/* Primary KPI Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
        {/* Card 1: Total Revenue */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>TOTAL REVENUE</span>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: 8, borderRadius: 10 }}>
              <TrendingUp size={20} color="#34d399" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#34d399', display: 'flex', alignItems: 'center' }}>
            <IndianRupee size={22} /> {metrics.revenue.totalRevenue.toLocaleString('en-IN')}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>
            Today: ₹{metrics.revenue.todayRevenue.toLocaleString('en-IN')} • Week: ₹{metrics.revenue.weeklyRevenue.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Card 2: Total Bookings */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>CONFIRMED BOOKINGS</span>
            <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: 8, borderRadius: 10 }}>
              <Ticket size={20} color="#3b82f6" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900 }}>{metrics.bookings.totalBookingsCount}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>
            Today: {metrics.bookings.todayBookingsCount} • Week: {metrics.bookings.weeklyBookingsCount}
          </span>
        </div>

        {/* Card 3: Overall Occupancy */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>OVERALL OCCUPANCY</span>
            <div style={{ background: 'rgba(139, 92, 246, 0.15)', padding: 8, borderRadius: 10 }}>
              <PieChart size={20} color="#8b5cf6" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#c4b5fd' }}>
            {metrics.occupancy.overallOccupancyPercentage}%
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>
            {metrics.occupancy.totalConfirmedPassengers} / {metrics.occupancy.totalSeatsCapacity} total seats filled
          </span>
        </div>

        {/* Card 4: Fleet Utilization */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>FLEET UTILIZATION</span>
            <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: 8, borderRadius: 10 }}>
              <Bus size={20} color="#fbbf24" />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900 }}>{metrics.fleet.busUtilizationPercentage}%</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: 4, display: 'block' }}>
            {metrics.fleet.activeBusesWithTrips} active buses of {metrics.fleet.totalBuses}
          </span>
        </div>
      </div>

      {/* Operational Lifecycle Breakdown */}
      <div className="glass-card" style={{ padding: 24 }}>
        <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={18} color="#3b82f6" /> Trip Lifecycle Breakdown
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>UPCOMING / SCHEDULED</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#60a5fa', marginTop: 4 }}>
              {metrics.operations.scheduledTrips}
            </div>
          </div>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>BOARDING NOW</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fbbf24', marginTop: 4 }}>
              {metrics.operations.boardingTrips}
            </div>
          </div>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>IN TRANSIT</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#818cf8', marginTop: 4 }}>
              {metrics.operations.inTransitTrips}
            </div>
          </div>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>ARRIVED / COMPLETED</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#34d399', marginTop: 4 }}>
              {metrics.operations.completedTrips}
            </div>
          </div>
          <div style={{ background: 'rgba(244, 63, 94, 0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(244, 63, 94, 0.2)' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>CANCELLED</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fb7185', marginTop: 4 }}>
              {metrics.operations.cancelledTrips}
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Route Revenue Table + Top Performing Trips */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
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

        {/* Top Performing Trips Drilldown */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={18} color="#10b981" /> High Revenue Trips Drilldown
          </h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-surface-border)', color: 'var(--color-text-dim)' }}>
                <th style={{ padding: '10px 12px' }}>Trip / Bus</th>
                <th style={{ padding: '10px 12px' }}>Occupancy</th>
                <th style={{ padding: '10px 12px', textAlign: 'right' }}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {metrics.tripPerformance.map((t: any) => (
                <tr key={t.tripId} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: 600 }}>{t.routeName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.busNumber}</div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ fontWeight: 700, color: t.occupancyPercentage >= 80 ? '#34d399' : '#60a5fa' }}>
                      {t.passengers} / {t.capacity} ({t.occupancyPercentage}%)
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: 700, color: '#34d399' }}>
                    ₹{t.revenue.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
