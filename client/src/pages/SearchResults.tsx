import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { formatTimeIST, formatDateIST, formatDuration } from '../utils/time.utils';
import { Bus, MapPin, Calendar, Clock, ArrowRight, IndianRupee, Filter, Search } from 'lucide-react';

interface TripItem {
  id: string;
  bus: { id: string; busNumber: string; busType: string; totalCapacity: number };
  route: { id: string; sourceCity: string; destinationCity: string; distanceKm: number; estimatedDurationMinutes: number };
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  basePrice: number;
  availableSeats: number;
  departureWindow: string;
}

interface SearchResultsProps {
  onSelectTrip: (tripId: string) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ onSelectTrip }) => {
  const [sourceCity, setSourceCity] = useState('Bangalore');
  const [destinationCity, setDestinationCity] = useState('Chennai');
  const [journeyDate, setJourneyDate] = useState('');

  // Filters
  const [busTypeFilter, setBusTypeFilter] = useState<string>('ALL');
  const [windowFilter, setWindowFilter] = useState<string>('ALL');

  const [trips, setTrips] = useState<TripItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTrips = async () => {
    setLoading(true);
    setError('');

    const queryParams = new URLSearchParams({
      sourceCity,
      destinationCity,
      ...(journeyDate && { date: journeyDate }),
      busType: busTypeFilter,
      departureWindow: windowFilter,
    });

    const res = await apiRequest<TripItem[]>(`/trips/search?${queryParams.toString()}`);
    if (res.success && res.data) {
      setTrips(res.data);
    } else {
      setError(res.message || 'No trips found');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTrips();
  }, [busTypeFilter, windowFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTrips();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Search Header Banner */}
      <div className="glass-card" style={{ padding: 28 }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>Source City</label>
            <div style={{ position: 'relative' }}>
              <input
                required
                type="text"
                value={sourceCity}
                onChange={(e) => setSourceCity(e.target.value)}
                placeholder="Bangalore"
                style={{ width: '100%', padding: '12px 16px', paddingLeft: 40, borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
              />
              <MapPin size={18} color="#3b82f6" style={{ position: 'absolute', left: 12, top: 14 }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>Destination City</label>
            <div style={{ position: 'relative' }}>
              <input
                required
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="Chennai"
                style={{ width: '100%', padding: '12px 16px', paddingLeft: 40, borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
              />
              <MapPin size={18} color="#8b5cf6" style={{ position: 'absolute', left: 12, top: 14 }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>Journey Date</label>
            <div style={{ position: 'relative' }}>
              <input
                type="date"
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', paddingLeft: 40, borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
              />
              <Calendar size={18} color="#34d399" style={{ position: 'absolute', left: 12, top: 14 }} />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ height: 46, justifyContent: 'center' }}>
            <Search size={18} /> Search Buses
          </button>
        </form>
      </div>

      {/* Results Layout Grid: Sidebar Filters + Trip Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Filters Sidebar */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--color-surface-border)', paddingBottom: 12 }}>
            <Filter size={18} color="#3b82f6" />
            <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Filter Results</h4>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>Bus Type</label>
            <select
              value={busTypeFilter}
              onChange={(e) => setBusTypeFilter(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
            >
              <option value="ALL">All Bus Types</option>
              <option value="AC_SLEEPER">AC Sleeper</option>
              <option value="SLEEPER">Non-AC Sleeper</option>
              <option value="LUXURY_MULTI_AXLE">Luxury Multi-Axle Volvo</option>
              <option value="AC_SEATER">AC Seater</option>
              <option value="SEATER">Seater</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>Departure Window</label>
            <select
              value={windowFilter}
              onChange={(e) => setWindowFilter(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
            >
              <option value="ALL">All Departure Times</option>
              <option value="MORNING">Morning (06:00 - 12:00)</option>
              <option value="AFTERNOON">Afternoon (12:00 - 18:00)</option>
              <option value="EVENING">Evening (18:00 - 24:00)</option>
              <option value="NIGHT">Night (00:00 - 06:00)</option>
            </select>
          </div>
        </div>

        {/* Trips List */}
        <div>
          {loading ? (
            <p style={{ color: 'var(--color-text-muted)' }}>Searching for active scheduled departures...</p>
          ) : error ? (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: '#fb7185' }}>{error}</div>
          ) : trips.length === 0 ? (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No available bus departures found matching your search parameters.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {trips.map((t) => {
                const depTimeStr = formatTimeIST(t.departureTime);
                const depDateStr = formatDateIST(t.departureTime);
                const arrTimeStr = formatTimeIST(t.arrivalTime);
                const arrDateStr = formatDateIST(t.arrivalTime);
                const isNextDay = depDateStr !== arrDateStr;
                const durationStr = formatDuration(t.durationMinutes);

                return (
                  <div key={t.id} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', padding: 10, borderRadius: 12 }}>
                          <Bus size={22} color="#fff" />
                        </div>
                        <div>
                          <h4 style={{ fontSize: '1.2rem', fontWeight: 700 }}>ARNS Travels - {t.bus.busNumber}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{t.bus.busType.replace(/_/g, ' ')}</span>
                        </div>
                      </div>

                      <span className={t.availableSeats > 5 ? 'badge badge-emerald' : 'badge badge-amber'}>
                        {t.availableSeats} Seats Available
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-surface-border)', borderBottom: '1px solid var(--color-surface-border)', padding: '16px 0' }}>
                      <div>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{depTimeStr}</div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{depDateStr}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{t.route.sourceCity}</div>
                      </div>

                      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={12} /> {durationStr}
                        </span>
                        <div style={{ width: 100, height: 2, background: 'var(--color-primary)', position: 'relative' }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', position: 'absolute', top: -2, right: 0 }} />
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                          {arrTimeStr}
                          {isNextDay && (
                            <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: 4, background: 'rgba(139,92,246,0.2)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.4)', fontWeight: 700 }}>
                              +1 DAY
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{arrDateStr}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{t.route.destinationCity}</div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          <IndianRupee size={20} /> {t.basePrice}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>Base Fare</span>
                      </div>

                      <button
                        onClick={() => onSelectTrip(t.id)}
                        className="btn-primary"
                        style={{ padding: '10px 20px' }}
                      >
                        Select Seats <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
