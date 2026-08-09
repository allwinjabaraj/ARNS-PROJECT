import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { UserCheck, Plus, Trash2, Edit3, Phone, Shield } from 'lucide-react';

interface Driver {
  id: string;
  fullName: string;
  phone: string;
  licenseNumber: string;
  status: 'ACTIVE' | 'ON_TRIP' | 'INACTIVE';
  _count?: { trips: number };
}

export const DriverManagement: React.FC = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'ON_TRIP' | 'INACTIVE'>('ACTIVE');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchDrivers = async () => {
    setLoading(true);
    const res = await apiRequest<Driver[]>('/admin/drivers');
    if (res.success && res.data) {
      setDrivers(res.data);
    } else {
      setError(res.message || 'Failed to load drivers');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const payload = { fullName, phone, licenseNumber, status };
    let res;

    if (editingId) {
      res = await apiRequest(`/admin/drivers/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      res = await apiRequest('/admin/drivers', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    if (res.success) {
      setShowModal(false);
      resetForm();
      fetchDrivers();
    } else {
      setError(res.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this driver?')) return;
    const res = await apiRequest(`/admin/drivers/${id}`, { method: 'DELETE' });
    if (res.success) {
      fetchDrivers();
    } else {
      alert(res.message || 'Delete failed');
    }
  };

  const startEdit = (driver: Driver) => {
    setEditingId(driver.id);
    setFullName(driver.fullName);
    setPhone(driver.phone);
    setLicenseNumber(driver.licenseNumber);
    setStatus(driver.status);
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setPhone('');
    setLicenseNumber('');
    setStatus('ACTIVE');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Driver Fleet Directory</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Manage licensed bus drivers and trip availability status.</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="btn-primary"
        >
          <Plus size={18} /> Add New Driver
        </button>
      </div>

      {error && <div style={{ padding: 12, borderRadius: 8, background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185' }}>{error}</div>}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div className="glass-card" style={{ maxWidth: 480, width: '100%', padding: 32 }}>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 20 }}>{editingId ? 'Edit Driver' : 'Register New Driver'}</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Full Name</label>
                <input required type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Ramesh Kumar"
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Phone Number (10 Digits)</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210"
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>License Number</label>
                <input required type="text" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} placeholder="DL-KA-2024-998811"
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Current Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as any)}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ON_TRIP">ON TRIP</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Driver</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Driver List Table */}
      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading drivers...</p>
      ) : drivers.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No drivers registered yet. Click "Add New Driver" to register staff.
        </div>
      ) : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--color-surface-border)', color: 'var(--color-text-dim)' }}>
                <th style={{ padding: '16px 20px' }}>Driver Name</th>
                <th style={{ padding: '16px 20px' }}>Phone</th>
                <th style={{ padding: '16px 20px' }}>License Number</th>
                <th style={{ padding: '16px 20px' }}>Status</th>
                <th style={{ padding: '16px 20px' }}>Assigned Trips</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => (
                <tr key={d.id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <UserCheck size={18} color="#3b82f6" /> {d.fullName}
                  </td>
                  <td style={{ padding: '16px 20px', color: 'var(--color-text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Phone size={14} /> {d.phone}</span>
                  </td>
                  <td style={{ padding: '16px 20px', fontFamily: 'monospace' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Shield size={14} color="#8b5cf6" /> {d.licenseNumber}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span className={d.status === 'ACTIVE' ? 'badge badge-emerald' : d.status === 'ON_TRIP' ? 'badge badge-amber' : 'badge badge-rose'}>
                      {d.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', color: 'var(--color-text-muted)' }}>{d._count?.trips || 0} Trips</td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <button onClick={() => startEdit(d)} style={{ padding: 6, color: '#3b82f6', marginRight: 8 }} title="Edit"><Edit3 size={16} /></button>
                    <button onClick={() => handleDelete(d.id)} style={{ padding: 6, color: '#fb7185' }} title="Delete"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
