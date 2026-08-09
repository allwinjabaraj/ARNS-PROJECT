import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { MapPin, Plus, Trash2, Navigation, Clock, ArrowRight } from 'lucide-react';

interface StopPoint {
  stopName: string;
  landmark?: string;
  offsetMinutes: number;
}

interface Route {
  id: string;
  sourceCity: string;
  destinationCity: string;
  distanceKm: number;
  estimatedDurationMinutes: number;
  boardingPoints: StopPoint[];
  droppingPoints: StopPoint[];
  _count?: { trips: number };
}

export const RouteManagement: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [sourceCity, setSourceCity] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [distanceKm, setDistanceKm] = useState(350);
  const [durationHours, setDurationHours] = useState(7);
  const [durationMins, setDurationMins] = useState(30);

  const [boardingPoints, setBoardingPoints] = useState<StopPoint[]>([
    { stopName: 'Central Bus Terminal', landmark: 'Platform 1', offsetMinutes: 0 },
    { stopName: 'Bypass Highway Circle', landmark: 'Toll Plaza', offsetMinutes: 30 },
  ]);

  const [droppingPoints, setDroppingPoints] = useState<StopPoint[]>([
    { stopName: 'City Main Drop Point', landmark: 'Railway Station Gate', offsetMinutes: 0 },
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchRoutes = async () => {
    setLoading(true);
    const res = await apiRequest<Route[]>('/admin/routes');
    if (res.success && res.data) {
      setRoutes(res.data);
    } else {
      setError(res.message || 'Failed to load routes');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleAddBoardingPoint = () => {
    setBoardingPoints([...boardingPoints, { stopName: '', landmark: '', offsetMinutes: 15 }]);
  };

  const handleAddDroppingPoint = () => {
    setDroppingPoints([...droppingPoints, { stopName: '', landmark: '', offsetMinutes: 15 }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const totalDurationMinutes = (Number(durationHours) * 60) + Number(durationMins);

    const payload = {
      sourceCity,
      destinationCity,
      distanceKm: Number(distanceKm),
      estimatedDurationMinutes: totalDurationMinutes,
      boardingPoints,
      droppingPoints,
    };

    let res;
    if (editingId) {
      res = await apiRequest(`/admin/routes/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify({ sourceCity, destinationCity, distanceKm: Number(distanceKm), estimatedDurationMinutes: totalDurationMinutes }),
      });
    } else {
      res = await apiRequest('/admin/routes', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    if (res.success) {
      setShowModal(false);
      resetForm();
      fetchRoutes();
    } else {
      setError(res.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this route?')) return;
    const res = await apiRequest(`/admin/routes/${id}`, { method: 'DELETE' });
    if (res.success) {
      fetchRoutes();
    } else {
      alert(res.message || 'Delete failed');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setSourceCity('');
    setDestinationCity('');
    setDistanceKm(350);
    setDurationHours(7);
    setDurationMins(30);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Routes & Stops Directory</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Configure source/destination routes with custom boarding & dropping stop timelines.</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          <Plus size={18} /> Create New Route
        </button>
      </div>

      {error && <div style={{ padding: 12, borderRadius: 8, background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185' }}>{error}</div>}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div className="glass-card" style={{ maxWidth: 640, width: '100%', padding: 32, maxHeight: '90vh', overflowY: 'auto' }}>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 20 }}>{editingId ? 'Edit Route' : 'Create New Route & Stops'}</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Source City</label>
                  <input required type="text" value={sourceCity} onChange={(e) => setSourceCity(e.target.value)} placeholder="e.g. Bangalore"
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Destination City</label>
                  <input required type="text" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Chennai"
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Distance (Km)</label>
                  <input required type="number" value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value))}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Duration (Hours)</label>
                  <input required type="number" min={0} value={durationHours} onChange={(e) => setDurationHours(Number(e.target.value))}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Duration (Mins)</label>
                  <input required type="number" min={0} max={59} value={durationMins} onChange={(e) => setDurationMins(Number(e.target.value))}
                    style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                </div>
              </div>

              {!editingId && (
                <>
                  <div style={{ borderTop: '1px solid var(--color-surface-border)', paddingTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                      <label style={{ fontSize: '0.9rem', fontWeight: 600, color: '#34d399' }}>Boarding Points</label>
                      <button type="button" onClick={handleAddBoardingPoint} style={{ color: '#3b82f6', fontSize: '0.8rem' }}>+ Add Stop</button>
                    </div>
                    {boardingPoints.map((bp, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: 8, marginBottom: 8 }}>
                        <input placeholder="Stop Name" value={bp.stopName} onChange={(e) => {
                          const copy = [...boardingPoints]; copy[idx].stopName = e.target.value; setBoardingPoints(copy);
                        }} style={{ padding: 8, borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                        <input placeholder="Landmark" value={bp.landmark || ''} onChange={(e) => {
                          const copy = [...boardingPoints]; copy[idx].landmark = e.target.value; setBoardingPoints(copy);
                        }} style={{ padding: 8, borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                        <input type="number" placeholder="Offset min" value={bp.offsetMinutes} onChange={(e) => {
                          const copy = [...boardingPoints]; copy[idx].offsetMinutes = Number(e.target.value); setBoardingPoints(copy);
                        }} style={{ padding: 8, borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px solid var(--color-surface-border)', paddingTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                      <label style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fb7185' }}>Dropping Points</label>
                      <button type="button" onClick={handleAddDroppingPoint} style={{ color: '#3b82f6', fontSize: '0.8rem' }}>+ Add Stop</button>
                    </div>
                    {droppingPoints.map((dp, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: 8, marginBottom: 8 }}>
                        <input placeholder="Stop Name" value={dp.stopName} onChange={(e) => {
                          const copy = [...droppingPoints]; copy[idx].stopName = e.target.value; setDroppingPoints(copy);
                        }} style={{ padding: 8, borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                        <input placeholder="Landmark" value={dp.landmark || ''} onChange={(e) => {
                          const copy = [...droppingPoints]; copy[idx].landmark = e.target.value; setDroppingPoints(copy);
                        }} style={{ padding: 8, borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                        <input type="number" placeholder="Offset min" value={dp.offsetMinutes} onChange={(e) => {
                          const copy = [...droppingPoints]; copy[idx].offsetMinutes = Number(e.target.value); setDroppingPoints(copy);
                        }} style={{ padding: 8, borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Route</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Routes List */}
      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading routes...</p>
      ) : routes.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No routes defined. Click "Create New Route" to set up source & destination paths.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {routes.map((r) => {
            const hours = Math.floor(r.estimatedDurationMinutes / 60);
            const mins = r.estimatedDurationMinutes % 60;
            return (
              <div key={r.id} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', padding: 12, borderRadius: 12 }}>
                      <Navigation size={22} color="#fff" />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {r.sourceCity} <ArrowRight size={18} color="#94a3b8" /> {r.destinationCity}
                      </h4>
                      <div style={{ display: 'flex', gap: 16, marginTop: 4, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><MapPin size={14} /> {r.distanceKm} km</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> {hours}h {mins}m</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="badge badge-emerald">{r.boardingPoints?.length || 0} Boarding Stops</span>
                    <span className="badge badge-rose">{r.droppingPoints?.length || 0} Drop Stops</span>
                    <button onClick={() => handleDelete(r.id)} style={{ padding: 6, color: '#fb7185' }} title="Delete"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
