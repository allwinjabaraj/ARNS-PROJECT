import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { apiRequest } from './services/api';
import { AdminDashboard } from './pages/AdminDashboard';
import { SearchResults } from './pages/SearchResults';
import { SeatSelectionPageWithProceed } from './pages/SeatSelectionPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TicketViewPage } from './pages/TicketViewPage';
import { PassengerProfile } from './pages/PassengerProfile';
import { Bus, Shield, User as UserIcon, LogOut, Lock, Sparkles, Ticket, ShieldCheck } from 'lucide-react';

export const App: React.FC = () => {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Passenger Navigation State
  const [currentView, setCurrentView] = useState<'search' | 'seat-selection' | 'checkout' | 'ticket' | 'my-bookings'>('search');
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
  const [selectedBoardingId, setSelectedBoardingId] = useState<string>('');
  const [selectedDroppingId, setSelectedDroppingId] = useState<string>('');
  const [confirmedPnr, setConfirmedPnr] = useState<string | null>(null);
  const [tempTripData, setTempTripData] = useState<any>(null);

  // Auth Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    setIsSubmitting(false);

    if (res.success && res.data) {
      login(res.data.token, res.data.user);
      setSuccessMsg('Logged in successfully!');
    } else {
      setErrorMsg(res.message || 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    // Public registration always creates a PASSENGER account
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, phone, password }),
    });

    setIsSubmitting(false);

    if (res.success && res.data) {
      login(res.data.token, res.data.user);
      setSuccessMsg('Registration successful! Welcome to ARNS Travels.');
    } else {
      setErrorMsg(res.message || 'Registration failed');
    }
  };

  const handleSelectTrip = (tripId: string) => {
    setSelectedTripId(tripId);
    setCurrentView('seat-selection');
  };

  const handleProceedToCheckout = (seats: any[], boardingId: string, droppingId: string, tripData: any) => {
    if (!isAuthenticated) {
      alert('Please Sign In or Register to complete your ticket booking.');
      return;
    }
    setSelectedSeats(seats);
    setSelectedBoardingId(boardingId);
    setSelectedDroppingId(droppingId);
    setTempTripData(tripData);
    setCurrentView('checkout');
  };

  const handleBookingConfirmed = (pnr: string) => {
    setConfirmedPnr(pnr);
    setCurrentView('ticket');
  };

  const isAdminUser = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <Bus size={48} color="#3b82f6" style={{ animation: 'bounce 1s infinite' }} />
          <p style={{ marginTop: 16, color: 'var(--color-text-muted)', fontSize: '1rem' }}>Loading ARNS Travels System...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>
      {/* Header */}
      <header style={{
        padding: '16px 32px',
        borderBottom: '1px solid var(--color-surface-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(19, 25, 39, 0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => { setCurrentView('search'); setSelectedTripId(null); }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            padding: 10,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)'
          }}>
            <Bus size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ARNS Travels
            </h1>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>Production Bus Booking Platform</span>
          </div>
        </div>

        {isAuthenticated && user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {user.role === 'PASSENGER' && (
              <button
                onClick={() => setCurrentView('my-bookings')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: 'rgba(59, 130, 246, 0.15)',
                  color: '#3b82f6',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                <Ticket size={16} /> My Bookings
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--color-surface)', padding: '6px 14px', borderRadius: 20, border: '1px solid var(--color-surface-border)' }}>
              {user.role === 'SUPER_ADMIN' ? (
                <ShieldCheck size={16} color="#8b5cf6" />
              ) : user.role === 'ADMIN' ? (
                <Shield size={16} color="#3b82f6" />
              ) : (
                <UserIcon size={16} color="#10b981" />
              )}
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.fullName}</span>
              <span className={user.role === 'SUPER_ADMIN' ? 'badge badge-rose' : user.role === 'ADMIN' ? 'badge badge-amber' : 'badge badge-emerald'}>
                {user.role}
              </span>
            </div>

            <button
              onClick={() => { setCurrentView('search'); setSelectedTripId(null); logout(); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 8,
                background: 'rgba(244, 63, 94, 0.1)',
                color: '#fb7185',
                border: '1px solid rgba(244, 63, 94, 0.2)',
                fontSize: '0.85rem',
                fontWeight: 600
              }}
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setActiveTab('login')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                background: activeTab === 'login' ? 'var(--color-primary)' : 'transparent',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.9rem'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('register')}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                background: activeTab === 'register' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.9rem'
              }}
            >
              Register
            </button>
          </div>
        )}
      </header>

      {/* Main Body */}
      <main style={{ flex: 1, padding: '40px 24px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        {isAuthenticated && user ? (
          isAdminUser ? (
            <AdminDashboard />
          ) : currentView === 'my-bookings' ? (
            <PassengerProfile onViewTicket={(pnr) => { setConfirmedPnr(pnr); setCurrentView('ticket'); }} />
          ) : currentView === 'ticket' && confirmedPnr ? (
            <TicketViewPage pnr={confirmedPnr} onBackToHome={() => { setCurrentView('search'); setSelectedTripId(null); }} />
          ) : currentView === 'checkout' && tempTripData ? (
            <CheckoutPage
              tripData={tempTripData}
              selectedSeats={selectedSeats}
              boardingPointId={selectedBoardingId}
              droppingPointId={selectedDroppingId}
              onBack={() => setCurrentView('seat-selection')}
              onBookingConfirmed={handleBookingConfirmed}
            />
          ) : currentView === 'seat-selection' && selectedTripId ? (
            <SeatSelectionPageWithProceed
              tripId={selectedTripId}
              onBack={() => setCurrentView('search')}
              onProceedToCheckout={handleProceedToCheckout}
            />
          ) : (
            <SearchResults onSelectTrip={handleSelectTrip} />
          )
        ) : currentView === 'ticket' && confirmedPnr ? (
          <TicketViewPage pnr={confirmedPnr} onBackToHome={() => { setCurrentView('search'); setSelectedTripId(null); }} />
        ) : (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 40, alignItems: 'center', marginBottom: 40 }}>
              {/* Hero Banner */}
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 20, background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.3)', marginBottom: 20 }}>
                  <Sparkles size={16} color="#a78bfa" />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#c4b5fd' }}>Clean Architecture & Hardened Security</span>
                </div>
                <h2 style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1.15, marginBottom: 20 }}>
                  Book E-Tickets with <span style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ARNS Travels</span>
                </h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem' }}>
                  Real-time seat locking, instant mock payment, scannable QR ticket, downloadable PDF boarding pass, and strict RBAC authorization.
                </p>
              </div>

              {/* Auth Form Card */}
              <div className="glass-card" style={{ padding: 32 }}>
                <div style={{ display: 'flex', borderBottom: '1px solid var(--color-surface-border)', marginBottom: 24 }}>
                  <button
                    onClick={() => setActiveTab('login')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      textAlign: 'center',
                      fontWeight: 600,
                      fontSize: '1rem',
                      color: activeTab === 'login' ? '#ffffff' : 'var(--color-text-muted)',
                      borderBottom: activeTab === 'login' ? '2px solid var(--color-primary)' : 'none'
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setActiveTab('register')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      textAlign: 'center',
                      fontWeight: 600,
                      fontSize: '1rem',
                      color: activeTab === 'register' ? '#ffffff' : 'var(--color-text-muted)',
                      borderBottom: activeTab === 'register' ? '2px solid var(--color-primary)' : 'none'
                    }}
                  >
                    Register
                  </button>
                </div>

                {errorMsg && (
                  <div style={{ padding: 12, borderRadius: 8, background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#fb7185', fontSize: '0.85rem', marginBottom: 16 }}>
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div style={{ padding: 12, borderRadius: 8, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '0.85rem', marginBottom: 16 }}>
                    {successMsg}
                  </div>
                )}

                {activeTab === 'login' ? (
                  <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Email Address / Admin User ID</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="passenger@arns.com or admin@arns.com"
                        style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#ffffff', fontSize: '0.95rem', outline: 'none' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Password</label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#ffffff', fontSize: '0.95rem', outline: 'none' }}
                      />
                    </div>

                    <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
                      <Lock size={18} /> {isSubmitting ? 'Signing in...' : 'Sign In'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Full Name</label>
                      <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#ffffff', fontSize: '0.95rem', outline: 'none' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Email Address</label>
                      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#ffffff', fontSize: '0.95rem', outline: 'none' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Phone Number (10 Digits)</label>
                      <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#ffffff', fontSize: '0.95rem', outline: 'none' }} />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Password</label>
                      <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" style={{ width: '100%', padding: '12px 16px', borderRadius: 10, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#ffffff', fontSize: '0.95rem', outline: 'none' }} />
                    </div>

                    <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
                      <UserIcon size={18} /> {isSubmitting ? 'Creating Account...' : 'Create Account'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Public Trip Search Section */}
            {currentView === 'seat-selection' && selectedTripId ? (
              <SeatSelectionPageWithProceed
                tripId={selectedTripId}
                onBack={() => setCurrentView('search')}
                onProceedToCheckout={handleProceedToCheckout}
              />
            ) : (
              <SearchResults onSelectTrip={handleSelectTrip} />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ padding: '24px 32px', textAlign: 'center', borderTop: '1px solid var(--color-surface-border)', color: 'var(--color-text-dim)', fontSize: '0.85rem' }}>
        © 2026 ARNS Travels. All Rights Reserved. Clean Architecture & Hardened Role Architecture.
      </footer>
    </div>
  );
};
