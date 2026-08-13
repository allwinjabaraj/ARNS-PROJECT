import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { apiRequest } from './services/api';
import { AdminDashboard } from './pages/AdminDashboard';
import { SearchResults } from './pages/SearchResults';
import { SeatSelectionPageWithProceed } from './pages/SeatSelectionPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TicketViewPage } from './pages/TicketViewPage';
import { PassengerProfile } from './pages/PassengerProfile';
import { LiveClock } from './components/common/LiveClock';
import { Bus, Shield, User as UserIcon, LogOut, Ticket, ShieldCheck } from 'lucide-react';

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
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Verifying production session...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Global Top Header Bar */}
      <header
        style={{
          borderBottom: '1px solid var(--color-surface-border)',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: '16px 32px'
        }}
      >
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Brand Logo */}
          <div
            onClick={() => { setCurrentView('search'); setSelectedTripId(null); }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
          >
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

          {/* Center/Right Control Section with Live Clock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <LiveClock />

            {isAuthenticated && user ? (
              <>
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
              </>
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
                    background: activeTab === 'register' ? 'var(--color-primary)' : 'transparent',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.9rem'
                  }}
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main View Container */}
      <main style={{ flex: 1, maxWidth: 1280, width: '100%', margin: '0 auto', padding: '32px 24px' }}>
        {isAdminUser ? (
          <AdminDashboard />
        ) : (
          <>
            {!isAuthenticated && (
              <div className="glass-card" style={{ maxWidth: 440, margin: '0 auto 40px', padding: 32 }}>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                    {activeTab === 'login' ? 'Welcome Back to ARNS Travels' : 'Create Passenger Account'}
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
                    {activeTab === 'login' ? 'Sign in to access your e-tickets & manage bookings' : 'Register to book seats on express & luxury bus routes'}
                  </p>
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
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Email Address</label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="passenger@arns.com"
                        style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Password</label>
                      <input
                        required
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <button
                      disabled={isSubmitting}
                      type="submit"
                      className="btn-primary"
                      style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                    >
                      {isSubmitting ? 'Authenticating...' : 'Sign In'}
                    </button>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 8 }}>
                      <span>Demo Super Admin: admin@arns.com</span>
                      <span>Demo Ops: ops_admin@arns.com</span>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Full Name</label>
                      <input
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Sundar Raj"
                        style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Email Address</label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="sundar@example.com"
                        style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Phone Number</label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Password</label>
                      <input
                        required
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        style={{ width: '100%', padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }}
                      />
                    </div>
                    <button
                      disabled={isSubmitting}
                      type="submit"
                      className="btn-primary"
                      style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                    >
                      {isSubmitting ? 'Creating Account...' : 'Register Passenger Account'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {currentView === 'search' && <SearchResults onSelectTrip={handleSelectTrip} />}
            {currentView === 'seat-selection' && selectedTripId && (
              <SeatSelectionPageWithProceed
                tripId={selectedTripId}
                onProceedToCheckout={handleProceedToCheckout}
                onBack={() => setCurrentView('search')}
              />
            )}
            {currentView === 'checkout' && selectedTripId && (
              <CheckoutPage
                tripId={selectedTripId}
                selectedSeats={selectedSeats}
                boardingPointId={selectedBoardingId}
                droppingPointId={selectedDroppingId}
                tripData={tempTripData}
                onBookingConfirmed={handleBookingConfirmed}
                onBack={() => setCurrentView('seat-selection')}
              />
            )}
            {currentView === 'ticket' && confirmedPnr && (
              <TicketViewPage
                pnr={confirmedPnr}
                onBackToSearch={() => { setCurrentView('search'); setConfirmedPnr(null); }}
              />
            )}
            {currentView === 'my-bookings' && (
              <PassengerProfile
                onViewTicket={(pnr: string) => { setConfirmedPnr(pnr); setCurrentView('ticket'); }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};
