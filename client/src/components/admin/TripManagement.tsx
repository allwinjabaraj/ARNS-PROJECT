import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { calculateDurationMinutes, formatDuration, formatDateTimeIST } from '../../utils/time.utils';
import { Calendar, Plus, Trash2, Bus, Clock, IndianRupee, AlertCircle } from 'lucide-react';

interface Trip {
  id: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  basePrice: number;
  status: 'SCHEDULED' | 'ON_GOING' | 'COMPLETED' | 'CANCELLED';
  computedStatus?: 'SCHEDULED' | 'BOARDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  bus: { id: string; busNumber: string; busType: string; totalCapacity: number };
  route: { id: string; sourceCity: string; destinationCity: string; distanceKm: number };
  driver: { id: string; fullName: string; phone: string };
  cleaner: { id: string; fullName: string; phone: string };
  _count?: { bookings: number };
}

export const TripManagement: React.FC = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [cleaners, setCleaners] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [busId, setBusId] = useState('');
  const [routeId, setRouteId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [cleanerId, setCleanerId] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [basePrice, setBasePrice] = useState(750);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchAllData = async () => {
    setLoading(true);
    const [tRes, bRes, rRes, dRes, cRes] = await Promise.all([
      apiRequest<Trip[]>('/admin/trips'),
      apiRequest<any[]>('/admin/buses'),
      apiRequest<any[]>('/admin/routes'),
      apiRequest<any[]>('/admin/drivers'),
      apiRequest<any[]>('/admin/cleaners'),
    ]);

    if (tRes.success && tRes.data) setTrips(tRes.data);
    if (bRes.success && bRes.data) setBuses(bRes.data);
    if (rRes.success && rRes.data) setRoutes(rRes.data);
    if (dRes.success && dRes.data) setDrivers(dRes.data);
    if (cRes.success && cRes.data) setCleaners(cRes.data);

    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Compute live travel duration in form
  const computedDurationMinutes =
    departureTime && arrivalTime
      ? calculateDurationMinutes(new Date(departureTime), new Date(arrivalTime))
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const dep = new Date(departureTime);
    const arr = new Date(arrivalTime);

    if (arr <= dep) {
      setError('Arrival date & time must be strictly after departure date & time.');
      return;
    }

    const payload = {
      busId,
      routeId,
      driverId,
      cleanerId,
      departureTime: dep.toISOString(),
      arrivalTime: arr.toISOString(),
      basePrice: Number(basePrice),
    };

    let res;
    if (editingId) {
      res = await apiRequest(`/admin/trips/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      res = await apiRequest('/admin/trips', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    if (res.success) {
      setShowModal(false);
      resetForm();
      fetchAllData();
    } else {
      setError(res.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to cancel/delete this trip?')) return;
    const res = await apiRequest(`/admin/trips/${id}`, { method: 'DELETE' });
    if (res.success) {
      fetchAllData();
    } else {
      alert(res.message || 'Delete failed');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setError('');
    setBusId(buses[0]?.id || '');
    setRouteId(routes[0]?.id || '');
    setDriverId(drivers[0]?.id || '');
    setCleanerId(cleaners[0]?.id || '');
    setDepartureTime('');
    setArrivalTime('');
    setBasePrice(750);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Trip Scheduling Engine</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Schedule bus departures, assign drivers & cleaners, set base pricing, and auto-calculate journey duration.
          </p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          <Plus size={18} /> Schedule New Trip
        </button>
      </div>

      {error && (
        <div style={{ padding: 14, borderRadius: 8, background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185', display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div className="glass-card" style={{ maxWidth: 580, width: '100%', padding: 32 }}>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 20, fontWeight: 700 }}>
              {editingId ? 'Edit Scheduled Trip' : 'Schedule New Bus Departure'}
            </h4>

            {error && (
              <div style={{ padding: 12, borderRadius: 8, background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185', marginBottom: 16, fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Select Route</label>
                <select required value={routeId} onChange={(e) => setRouteId(e.target.value)}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}>
                  <option value="">-- Choose Route --</option>
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.sourceCity} ➔ {r.destinationCity} ({r.distanceKm} km)</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Select Bus Fleet Item</label>
                <select required value={busId} onChange={(e) => setBusId(e.target.value)}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}>
                  <option value="">-- Choose Bus --</option>
                  {buses.map((b) => (
                    <option key={b.id} value={b.id}>{b.busNumber} ({b.busType.replace(/_/g, ' ')}) - {b.totalCapacity} Seats</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Assign Driver</label>
                  <select required value={driverId} onChange={(e) => setDriverId(e.target.value)}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}>
                    <option value="">-- Choose Driver --</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>{d.fullName} ({d.phone})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Assign Cleaner</label>
                  <select required value={cleanerId} onChange={(e) => setCleanerId(e.target.value)}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}>
                    <option value="">-- Choose Cleaner --</option>
                    {cleaners.map((c) => (
                      <option key={c.id} value={c.id}>{c.fullName} ({c.employeeId})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Departure Date & Time</label>
                  <input required type="datetime-local" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Arrival Date & Time</label>
                  <input required type="datetime-local" value={arrivalTime} onChange={(e) => setArrivalTime(e.target.value)}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
              </div>

              {/* Auto Calculated Duration Notice */}
              {computedDurationMinutes > 0 && (
                <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', color: '#38bdf8', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={16} />
                  <span>Auto Calculated Duration: <strong>{formatDuration(computedDurationMinutes)}</strong> ({computedDurationMinutes} mins)</span>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Base Ticket Fare (₹)</label>
                <input required type="number" min={100} value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))}
                  style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Trip</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trip List Table */}
      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading scheduled trips...</p>
      ) : trips.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No scheduled trips found. Click "Schedule New Trip" to launch departure.
        </div>
      ) : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--color-surface-border)', color: 'var(--color-text-dim)' }}>
                <th style={{ padding: '16px 20px' }}>Route & Bus</th>
                <th style={{ padding: '16px 20px' }}>Staff Assigned</th>
                <th style={{ padding: '16px 20px' }}>Departure / Duration (IST)</th>
                <th style={{ padding: '16px 20px' }}>Base Fare</th>
                <th style={{ padding: '16px 20px' }}>Lifecycle Status</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((t) => {
                const depDate = formatDateTimeIST(t.departureTime);
                const durationStr = formatDuration(t.durationMinutes);
                return (
                  <tr key={t.id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: 700 }}>{t.route?.sourceCity} ➔ {t.route?.destinationCity}</div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Bus size={12} /> {t.bus?.busNumber} ({t.bus?.busType.replace(/_/g, ' ')})
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '0.85rem' }}>
                      <div>Driver: <strong>{t.driver?.fullName}</strong></div>
                      <div style={{ color: 'var(--color-text-muted)' }}>Cleaner: {t.cleaner?.fullName}</div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={14} color="#3b82f6" /> {depDate}</div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {durationStr} duration
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#34d399' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center' }}><IndianRupee size={14} /> {t.basePrice}</span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className="badge badge-emerald">{t.computedStatus || t.status}</span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <button onClick={() => handleDelete(t.id)} style={{ padding: 6, color: '#fb7185' }} title="Delete"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
