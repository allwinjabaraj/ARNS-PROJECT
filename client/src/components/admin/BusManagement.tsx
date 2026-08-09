import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { Bus as BusIcon, Plus, Trash2, Edit3, Grid } from 'lucide-react';

interface Bus {
  id: string;
  busNumber: string;
  registrationNumber: string;
  busType: 'SEATER' | 'SLEEPER' | 'AC_SEATER' | 'AC_SLEEPER' | 'LUXURY_MULTI_AXLE';
  totalCapacity: number;
  layoutConfig: any;
  seats?: any[];
  _count?: { trips: number };
}

export const BusManagement: React.FC = () => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [busNumber, setBusNumber] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [busType, setBusType] = useState<Bus['busType']>('AC_SLEEPER');
  const [totalCapacity, setTotalCapacity] = useState(36);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchBuses = async () => {
    setLoading(true);
    const res = await apiRequest<Bus[]>('/admin/buses');
    if (res.success && res.data) {
      setBuses(res.data);
    } else {
      setError(res.message || 'Failed to load buses');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const payload = {
      busNumber,
      registrationNumber,
      busType,
      totalCapacity: Number(totalCapacity),
      layoutConfig: {
        rows: Math.ceil(totalCapacity / 4),
        cols: 4,
        decks: busType.includes('SLEEPER') ? ['LOWER', 'UPPER'] : ['LOWER'],
      },
    };

    let res;
    if (editingId) {
      res = await apiRequest(`/admin/buses/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      res = await apiRequest('/admin/buses', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    if (res.success) {
      setShowModal(false);
      resetForm();
      fetchBuses();
    } else {
      setError(res.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bus?')) return;
    const res = await apiRequest(`/admin/buses/${id}`, { method: 'DELETE' });
    if (res.success) {
      fetchBuses();
    } else {
      alert(res.message || 'Delete failed');
    }
  };

  const startEdit = (bus: Bus) => {
    setEditingId(bus.id);
    setBusNumber(bus.busNumber);
    setRegistrationNumber(bus.registrationNumber);
    setBusType(bus.busType);
    setTotalCapacity(bus.totalCapacity);
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setBusNumber('');
    setRegistrationNumber('');
    setBusType('AC_SLEEPER');
    setTotalCapacity(36);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Fleet Management</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Register buses, seat capacity, deck layouts, and registration details.</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          <Plus size={18} /> Register New Bus
        </button>
      </div>

      {error && <div style={{ padding: 12, borderRadius: 8, background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185' }}>{error}</div>}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div className="glass-card" style={{ maxWidth: 500, width: '100%', padding: 32 }}>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 20 }}>{editingId ? 'Edit Bus Fleet' : 'Register New Bus'}</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Bus Fleet Code/Number</label>
                <input required type="text" value={busNumber} onChange={(e) => setBusNumber(e.target.value)} placeholder="ARNS-LUX-01"
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Registration Number</label>
                <input required type="text" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="KA-01-F-9988"
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Bus Classification / Type</label>
                <select value={busType} onChange={(e) => setBusType(e.target.value as any)}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}>
                  <option value="AC_SLEEPER">AC Sleeper (2+1 / 2+2 Decks)</option>
                  <option value="SLEEPER">Non-AC Sleeper</option>
                  <option value="LUXURY_MULTI_AXLE">Luxury Volvo Multi-Axle AC Sleeper</option>
                  <option value="AC_SEATER">AC Seater (Pushback)</option>
                  <option value="SEATER">Non-AC Seater</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Total Seat Capacity</label>
                <input required type="number" min={10} max={60} value={totalCapacity} onChange={(e) => setTotalCapacity(Number(e.target.value))}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Bus</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bus Grid Cards */}
      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading bus fleet...</p>
      ) : buses.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No buses registered. Click "Register New Bus" to add fleet items.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {buses.map((b) => (
            <div key={b.id} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: 10, borderRadius: 12 }}>
                    <BusIcon size={24} color="#3b82f6" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{b.busNumber}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontFamily: 'monospace' }}>{b.registrationNumber}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => startEdit(b)} style={{ padding: 6, color: '#3b82f6' }} title="Edit"><Edit3 size={16} /></button>
                  <button onClick={() => handleDelete(b.id)} style={{ padding: 6, color: '#fb7185' }} title="Delete"><Trash2 size={16} /></button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-emerald">{b.busType.replace(/_/g, ' ')}</span>
                <span className="badge badge-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Grid size={12} /> {b.totalCapacity} SEATS
                </span>
              </div>

              <div style={{ borderTop: '1px solid var(--color-surface-border)', paddingTop: 12, fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Auto-configured Seats: {b.seats?.length || 0}</span>
                <span>Trips Scheduled: {b._count?.trips || 0}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
