import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { formatDateTimeIST, formatDuration } from '../../utils/time.utils';
import { Search, Filter, RotateCcw, IndianRupee, Eye, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export interface TravelHistoryRecord {
  id: string;
  tripStatus: string;
  computedStatus: 'SCHEDULED' | 'BOARDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  bus: {
    id: string;
    busNumber: string;
    busType: string;
    totalCapacity: number;
  };
  route: {
    id: string;
    sourceCity: string;
    destinationCity: string;
    distanceKm: number;
  };
  driver: {
    id: string;
    fullName: string;
    phone: string;
  };
  cleaner: {
    id: string;
    fullName: string;
  };
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  basePrice: number;
  bookedSeats: number;
  totalCapacity: number;
  occupancyPercentage: number;
  totalRevenue: number;
  bookingCount: number;
  createdAt: string;
}

export const AdminTravelHistoryView: React.FC = () => {
  const [records, setRecords] = useState<TravelHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [datePreset, setDatePreset] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [busTypeFilter, setBusTypeFilter] = useState<string>('ALL');
  const [occupancyFilter, setOccupancyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedRecord, setSelectedRecord] = useState<TravelHistoryRecord | null>(null);

  const fetchHistory = async () => {
    setLoading(true);

    let start = startDate;
    let end = endDate;

    if (datePreset === 'TODAY') {
      const today = new Date();
      start = new Date(today.setHours(0, 0, 0, 0)).toISOString();
      end = new Date(today.setHours(23, 59, 59, 999)).toISOString();
    } else if (datePreset === 'YESTERDAY') {
      const yest = new Date();
      yest.setDate(yest.getDate() - 1);
      start = new Date(yest.setHours(0, 0, 0, 0)).toISOString();
      end = new Date(yest.setHours(23, 59, 59, 999)).toISOString();
    } else if (datePreset === 'LAST_7_DAYS') {
      const d = new Date();
      end = d.toISOString();
      d.setDate(d.getDate() - 7);
      start = d.toISOString();
    } else if (datePreset === 'LAST_30_DAYS') {
      const d = new Date();
      end = d.toISOString();
      d.setDate(d.getDate() - 30);
      start = d.toISOString();
    }

    const queryParams = new URLSearchParams();
    if (start) queryParams.append('startDate', start);
    if (end) queryParams.append('endDate', end);
    if (statusFilter !== 'ALL') queryParams.append('status', statusFilter);
    if (busTypeFilter !== 'ALL') queryParams.append('busType', busTypeFilter);
    if (occupancyFilter !== 'ALL') queryParams.append('occupancyFilter', occupancyFilter);
    if (searchQuery.trim()) queryParams.append('search', searchQuery.trim());

    const res = await apiRequest<TravelHistoryRecord[]>(`/admin/travel-history?${queryParams.toString()}`);
    setLoading(false);

    if (res.success && res.data) {
      setRecords(res.data);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [datePreset, startDate, endDate, statusFilter, busTypeFilter, occupancyFilter]);

  const handleResetFilters = () => {
    setDatePreset('ALL');
    setStartDate('');
    setEndDate('');
    setStatusFilter('ALL');
    setBusTypeFilter('ALL');
    setOccupancyFilter('ALL');
    setSearchQuery('');
  };

  const getStatusBadge = (status: TravelHistoryRecord['computedStatus']) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="badge badge-emerald"><CheckCircle size={12} /> ARRIVED / COMPLETED</span>;
      case 'IN_TRANSIT':
        return <span className="badge badge-indigo"><Clock size={12} /> IN TRANSIT</span>;
      case 'BOARDING':
        return <span className="badge badge-amber"><Clock size={12} /> BOARDING</span>;
      case 'CANCELLED':
        return <span className="badge badge-rose"><AlertTriangle size={12} /> CANCELLED</span>;
      default:
        return <span className="badge badge-sky"><Clock size={12} /> SCHEDULED</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Filters Header Card */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Filter size={20} color="#3b82f6" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Advanced Travel History Filters</h3>
          </div>

          <button
            onClick={handleResetFilters}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#94a3b8',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={14} /> Reset Filters
          </button>
        </div>

        {/* Filter Controls Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {/* Search Query */}
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Live Search</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Route, Bus #, Driver, Cleaner..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchHistory()}
              />
              <Search
                size={16}
                color="#64748b"
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}
                onClick={fetchHistory}
              />
            </div>
          </div>

          {/* Date Presets */}
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Date Range</label>
            <select
              className="input-field"
              value={datePreset}
              onChange={(e) => setDatePreset(e.target.value)}
            >
              <option value="ALL">All Time History</option>
              <option value="TODAY">Today</option>
              <option value="YESTERDAY">Yesterday</option>
              <option value="LAST_7_DAYS">Last 7 Days</option>
              <option value="LAST_30_DAYS">Last 30 Days</option>
              <option value="CUSTOM">Custom Date Range</option>
            </select>
          </div>

          {datePreset === 'CUSTOM' && (
            <>
              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>From Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>To Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </>
          )}

          {/* Trip Status */}
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Trip Status</label>
            <select
              className="input-field"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Upcoming / Scheduled</option>
              <option value="BOARDING">Boarding Now</option>
              <option value="IN_TRANSIT">In Transit (On Going)</option>
              <option value="COMPLETED">Arrived / Completed</option>
              <option value="CANCELLED">Cancelled Trips</option>
            </select>
          </div>

          {/* Bus Category */}
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Bus Category</label>
            <select
              className="input-field"
              value={busTypeFilter}
              onChange={(e) => setBusTypeFilter(e.target.value)}
            >
              <option value="ALL">All Bus Types</option>
              <option value="SEATER">Seater</option>
              <option value="SLEEPER">Sleeper</option>
              <option value="AC_SEATER">A/C Seater</option>
              <option value="AC_SLEEPER">A/C Sleeper</option>
              <option value="LUXURY_MULTI_AXLE">Luxury Multi-Axle</option>
            </select>
          </div>

          {/* Occupancy Filter */}
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Occupancy Level</label>
            <select
              className="input-field"
              value={occupancyFilter}
              onChange={(e) => setOccupancyFilter(e.target.value)}
            >
              <option value="ALL">All Occupancy Levels</option>
              <option value="LOW">Low (&lt; 50%)</option>
              <option value="MEDIUM">Medium (50% - 80%)</option>
              <option value="HIGH">High (&gt; 80%)</option>
              <option value="FULL">Sold Out (100%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Travel History Records Table */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            Travel History Records ({records.length})
          </h3>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>
            Loading travel history records...
          </div>
        ) : records.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
            No travel history records match the selected filter criteria.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-surface-border)', textAlign: 'left', color: '#94a3b8' }}>
                  <th style={{ padding: 12 }}>ROUTE & BUS</th>
                  <th style={{ padding: 12 }}>DEPARTURE / ARRIVAL (IST)</th>
                  <th style={{ padding: 12 }}>STAFF</th>
                  <th style={{ padding: 12 }}>OCCUPANCY</th>
                  <th style={{ padding: 12 }}>REVENUE</th>
                  <th style={{ padding: 12 }}>STATUS</th>
                  <th style={{ padding: 12, textAlign: 'center' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 700, color: '#ffffff' }}>
                        {r.route.sourceCity} ➔ {r.route.destinationCity}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                        {r.bus.busNumber} • {r.bus.busType}
                      </div>
                    </td>

                    <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 600, color: '#e2e8f0' }}>
                        {formatDateTimeIST(r.departureTime)}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
                        Arrival: {formatDateTimeIST(r.arrivalTime)} ({formatDuration(r.durationMinutes)})
                      </div>
                    </td>

                    <td style={{ padding: 12 }}>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                        👤 {r.driver.fullName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        🧹 {r.cleaner.fullName}
                      </div>
                    </td>

                    <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 700, color: '#ffffff' }}>
                        {r.bookedSeats} / {r.totalCapacity} ({r.occupancyPercentage}%)
                      </div>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: 100,
                          height: 6,
                          borderRadius: 3,
                          background: 'rgba(255,255,255,0.1)',
                          marginTop: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${r.occupancyPercentage}%`,
                            height: '100%',
                            background:
                              r.occupancyPercentage >= 80
                                ? '#10b981'
                                : r.occupancyPercentage >= 50
                                ? '#3b82f6'
                                : '#f59e0b',
                          }}
                        />
                      </div>
                    </td>

                    <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center' }}>
                        <IndianRupee size={12} /> {r.totalRevenue.toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {r.bookingCount} booking(s)
                      </div>
                    </td>

                    <td style={{ padding: 12 }}>{getStatusBadge(r.computedStatus)}</td>

                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <button
                        onClick={() => setSelectedRecord(r)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 6,
                          background: 'rgba(59, 130, 246, 0.15)',
                          color: '#3b82f6',
                          border: '1px solid rgba(59, 130, 246, 0.3)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Eye size={12} /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Inspector Modal */}
      {selectedRecord && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 20,
          }}
        >
          <div
            className="glass-card"
            style={{
              padding: 28,
              maxWidth: 550,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Trip Inspector Record</h3>
              <button
                onClick={() => setSelectedRecord(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Trip ID</span>
                <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{selectedRecord.id}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Route</span>
                <span style={{ fontWeight: 700 }}>
                  {selectedRecord.route.sourceCity} ➔ {selectedRecord.route.destinationCity} ({selectedRecord.route.distanceKm} km)
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Bus Registration</span>
                <span style={{ fontWeight: 600 }}>{selectedRecord.bus.busNumber} ({selectedRecord.bus.busType})</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Scheduled Departure</span>
                <span style={{ fontWeight: 600 }}>{formatDateTimeIST(selectedRecord.departureTime)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Derived Arrival</span>
                <span style={{ fontWeight: 600 }}>{formatDateTimeIST(selectedRecord.arrivalTime)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Total Journey Duration</span>
                <span style={{ fontWeight: 600 }}>{formatDuration(selectedRecord.durationMinutes)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Driver & Cleaner</span>
                <span style={{ fontWeight: 600 }}>
                  {selectedRecord.driver.fullName} / {selectedRecord.cleaner.fullName}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Occupancy Rate</span>
                <span style={{ fontWeight: 700, color: '#10b981' }}>
                  {selectedRecord.bookedSeats} / {selectedRecord.totalCapacity} seats ({selectedRecord.occupancyPercentage}%)
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94a3b8' }}>Total Revenue Earned</span>
                <span style={{ fontWeight: 700, color: '#10b981' }}>
                  ₹ {selectedRecord.totalRevenue.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedRecord(null)}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                background: 'var(--color-primary)',
                color: '#fff',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Close Record
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
