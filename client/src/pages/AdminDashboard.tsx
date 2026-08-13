import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { DriverManagement } from '../components/admin/DriverManagement';
import { CleanerManagement } from '../components/admin/CleanerManagement';
import { BusManagement } from '../components/admin/BusManagement';
import { RouteManagement } from '../components/admin/RouteManagement';
import { TripManagement } from '../components/admin/TripManagement';
import { AdminAnalyticsView } from '../components/admin/AdminAnalyticsView';
import { AdminTravelHistoryView } from '../components/admin/AdminTravelHistoryView';
import { BusLayoutDesigner } from '../components/admin/BusLayoutDesigner';
import { AdminManagementView } from '../components/admin/AdminManagementView';
import { UserCheck, Sparkles, Bus, Navigation, Calendar, PieChart, ShieldCheck, History, Layout } from 'lucide-react';

type AdminTab = 'analytics' | 'history' | 'layout-designer' | 'trips' | 'buses' | 'routes' | 'drivers' | 'cleaners' | 'admin-users';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Top Banner */}
      <div className="glass-card" style={{ padding: '32px 40px', background: 'linear-gradient(135deg, rgba(19,25,39,0.9), rgba(59,130,246,0.15))' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 20, background: 'rgba(139,92,246,0.2)', marginBottom: 12 }}>
          <Sparkles size={14} color="#c4b5fd" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#c4b5fd' }}>
            {isSuperAdmin ? 'SUPER ADMIN CONTROL CENTER' : 'ADMINISTRATION CONTROL CENTER'}
          </span>
        </div>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Fleet & Operational Management</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', marginTop: 4 }}>
          Manage drivers, cleaners, bus fleets, seat layouts, route stops, schedule trip departures, inspect travel history, and review revenue analytics.
        </p>
      </div>

      {/* Admin Tab Navigation */}
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 12 }}>
        <button
          onClick={() => setActiveTab('analytics')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'analytics' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <PieChart size={18} /> Analytics & Metrics
        </button>

        <button
          onClick={() => setActiveTab('history')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'history' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <History size={18} color="#38bdf8" /> Travel History
        </button>

        <button
          onClick={() => setActiveTab('layout-designer')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'layout-designer' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <Layout size={18} color="#c4b5fd" /> Bus Layout Designer
        </button>

        <button
          onClick={() => setActiveTab('trips')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'trips' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <Calendar size={18} /> Trip Scheduler
        </button>

        <button
          onClick={() => setActiveTab('buses')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'buses' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <Bus size={18} /> Bus Fleet
        </button>

        <button
          onClick={() => setActiveTab('routes')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'routes' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <Navigation size={18} /> Routes & Stops
        </button>

        <button
          onClick={() => setActiveTab('drivers')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'drivers' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <UserCheck size={18} /> Drivers
        </button>

        <button
          onClick={() => setActiveTab('cleaners')}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: activeTab === 'cleaners' ? 'var(--color-primary)' : 'var(--color-surface)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--color-surface-border)',
            cursor: 'pointer',
          }}
        >
          <UserCheck size={18} color="#10b981" /> Cleaners
        </button>

        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab('admin-users')}
            style={{
              padding: '12px 20px',
              borderRadius: 12,
              background: activeTab === 'admin-users' ? 'linear-gradient(135deg, #8b5cf6, #ec4899)' : 'var(--color-surface)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              border: '1px solid rgba(139, 92, 246, 0.4)',
              cursor: 'pointer',
            }}
          >
            <ShieldCheck size={18} color="#ffffff" /> Admin Management
          </button>
        )}
      </div>

      {/* Active Tab View */}
      <div>
        {activeTab === 'analytics' && <AdminAnalyticsView />}
        {activeTab === 'history' && <AdminTravelHistoryView />}
        {activeTab === 'layout-designer' && (
          <BusLayoutDesigner
            onSaveLayout={(layout) => {
              alert(`Layout template "${layout.layoutName}" created successfully with ${layout.cells.filter(c => c.type === 'SEAT').length} seats.`);
              setActiveTab('buses');
            }}
          />
        )}
        {activeTab === 'trips' && <TripManagement />}
        {activeTab === 'buses' && <BusManagement />}
        {activeTab === 'routes' && <RouteManagement />}
        {activeTab === 'drivers' && <DriverManagement />}
        {activeTab === 'cleaners' && <CleanerManagement />}
        {activeTab === 'admin-users' && isSuperAdmin && <AdminManagementView />}
      </div>
    </div>
  );
};
