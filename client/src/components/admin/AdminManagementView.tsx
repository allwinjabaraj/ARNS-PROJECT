import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { User } from '../../types';
import { ShieldCheck, UserPlus, KeyRound, Power, Trash2, Edit3, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';

export const AdminManagementView: React.FC = () => {
  const [admins, setAdmins] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
  const [resettingPasswordAdmin, setResettingPasswordAdmin] = useState<User | null>(null);

  // Form States
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAdmins = async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await apiRequest<User[]>('/admin/admins');
    if (res.success && res.data) {
      setAdmins(res.data);
    } else {
      setErrorMsg(res.message || 'Failed to load administrator accounts');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const res = await apiRequest('/admin/admins', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, phone, password }),
    });

    setIsSubmitting(false);
    if (res.success) {
      setSuccessMsg('New ADMIN account created successfully!');
      setShowCreateModal(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      fetchAdmins();
    } else {
      setErrorMsg(res.message || 'Failed to create admin account');
    }
  };

  const handleEditAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const res = await apiRequest(`/admin/admins/${editingAdmin.id}`, {
      method: 'PUT',
      body: JSON.stringify({ fullName, email, phone }),
    });

    setIsSubmitting(false);
    if (res.success) {
      setSuccessMsg('Admin details updated successfully!');
      setEditingAdmin(null);
      fetchAdmins();
    } else {
      setErrorMsg(res.message || 'Failed to update admin account');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingPasswordAdmin) return;
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const res = await apiRequest(`/admin/admins/${resettingPasswordAdmin.id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });

    setIsSubmitting(false);
    if (res.success) {
      setSuccessMsg(`Password reset successfully for ${resettingPasswordAdmin.fullName}`);
      setResettingPasswordAdmin(null);
      setNewPassword('');
    } else {
      setErrorMsg(res.message || 'Failed to reset password');
    }
  };

  const handleToggleStatus = async (admin: User) => {
    if (admin.role === 'SUPER_ADMIN') {
      alert('Protected Account: SUPER_ADMIN cannot be deactivated.');
      return;
    }
    const targetStatus = admin.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (!confirm(`Are you sure you want to change account status of ${admin.fullName} to ${targetStatus}?`)) return;

    setErrorMsg('');
    setSuccessMsg('');
    const res = await apiRequest(`/admin/admins/${admin.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: targetStatus }),
    });

    if (res.success) {
      setSuccessMsg(`Admin status updated to ${targetStatus}`);
      fetchAdmins();
    } else {
      setErrorMsg(res.message || 'Failed to update status');
    }
  };

  const handleDeleteAdmin = async (admin: User) => {
    if (admin.role === 'SUPER_ADMIN') {
      alert('Protected Account: SUPER_ADMIN cannot be deleted.');
      return;
    }
    if (!confirm(`Are you sure you want to DELETE admin ${admin.fullName}? This action cannot be undone.`)) return;

    setErrorMsg('');
    setSuccessMsg('');
    const res = await apiRequest(`/admin/admins/${admin.id}`, {
      method: 'DELETE',
    });

    if (res.success) {
      setSuccessMsg('Admin account deleted successfully');
      fetchAdmins();
    } else {
      setErrorMsg(res.message || 'Failed to delete admin account');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 20, background: 'rgba(139, 92, 246, 0.15)', marginBottom: 8 }}>
            <Sparkles size={14} color="#a78bfa" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#c4b5fd' }}>SUPER ADMIN AUTHORITY</span>
          </div>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Admin Account Management</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Control system administrators, grant access credentials, reset passwords, and manage administrative privileges.
          </p>
        </div>

        <button
          onClick={() => {
            setFullName('');
            setEmail('');
            setPhone('');
            setPassword('');
            setShowCreateModal(true);
          }}
          className="btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <UserPlus size={18} /> Provision New Admin
        </button>
      </div>

      {errorMsg && (
        <div style={{ padding: 14, borderRadius: 10, background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#fb7185', fontSize: '0.9rem' }}>
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div style={{ padding: 14, borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '0.9rem' }}>
          {successMsg}
        </div>
      )}

      {/* Admin Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ marginTop: 12 }}>Loading administrator accounts...</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--color-surface-border)' }}>
                <th style={{ padding: '16px 20px', color: 'var(--color-text-dim)', fontWeight: 600 }}>ADMIN NAME</th>
                <th style={{ padding: '16px 20px', color: 'var(--color-text-dim)', fontWeight: 600 }}>EMAIL / USER ID</th>
                <th style={{ padding: '16px 20px', color: 'var(--color-text-dim)', fontWeight: 600 }}>PHONE NUMBER</th>
                <th style={{ padding: '16px 20px', color: 'var(--color-text-dim)', fontWeight: 600 }}>ROLE</th>
                <th style={{ padding: '16px 20px', color: 'var(--color-text-dim)', fontWeight: 600 }}>STATUS</th>
                <th style={{ padding: '16px 20px', color: 'var(--color-text-dim)', fontWeight: 600, textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => {
                const isSuper = admin.role === 'SUPER_ADMIN';
                const isActive = admin.status !== 'INACTIVE';
                return (
                  <tr key={admin.id} style={{ borderBottom: '1px solid var(--color-surface-border)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#ffffff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isSuper ? <ShieldCheck size={18} color="#8b5cf6" /> : <ShieldAlert size={18} color="#3b82f6" />}
                        {admin.fullName}
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>{admin.email}</td>
                    <td style={{ padding: '16px 20px', color: 'var(--color-text-muted)' }}>{admin.phone}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={isSuper ? 'badge badge-rose' : 'badge badge-amber'}>
                        {admin.role}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span className={isActive ? 'badge badge-emerald' : 'badge badge-rose'}>
                        {isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <button
                          onClick={() => {
                            setEditingAdmin(admin);
                            setFullName(admin.fullName);
                            setEmail(admin.email);
                            setPhone(admin.phone);
                          }}
                          title="Edit Details"
                          style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)' }}
                        >
                          <Edit3 size={14} />
                        </button>

                        <button
                          onClick={() => {
                            setResettingPasswordAdmin(admin);
                            setNewPassword('');
                          }}
                          title="Reset Password"
                          style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(139, 92, 246, 0.15)', color: '#a78bfa', border: '1px solid rgba(139, 92, 246, 0.3)' }}
                        >
                          <KeyRound size={14} />
                        </button>

                        {!isSuper && (
                          <>
                            <button
                              onClick={() => handleToggleStatus(admin)}
                              title={isActive ? 'Deactivate' : 'Activate'}
                              style={{ padding: '6px 10px', borderRadius: 6, background: isActive ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: isActive ? '#fbbf24' : '#34d399', border: `1px solid ${isActive ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)'}` }}
                            >
                              <Power size={14} />
                            </button>

                            <button
                              onClick={() => handleDeleteAdmin(admin)}
                              title="Delete Admin Account"
                              style={{ padding: '6px 10px', borderRadius: 6, background: 'rgba(244, 63, 94, 0.15)', color: '#fb7185', border: '1px solid rgba(244, 63, 94, 0.3)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE ADMIN MODAL */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: 480, padding: 32 }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 16 }}>Provision New Admin</h3>
            <form onSubmit={handleCreateAdmin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Full Name</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ops Administrator" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Email Address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin_name@arns.com" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Phone Number (10 Digits)</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9988776655" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Initial Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>{isSubmitting ? 'Creating...' : 'Create Admin'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ADMIN MODAL */}
      {editingAdmin && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: 480, padding: 32 }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 16 }}>Edit Admin Details</h3>
            <form onSubmit={handleEditAdmin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Full Name</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Email Address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>Phone Number</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setEditingAdmin(null)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>{isSubmitting ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}
      {resettingPasswordAdmin && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: 440, padding: 32 }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>Reset Admin Password</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>Set new login credentials for {resettingPasswordAdmin.fullName}</p>
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, color: 'var(--color-text-muted)' }}>New Password</label>
                <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-surface-border)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setResettingPasswordAdmin(null)} style={{ flex: 1, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: '#fff' }}>Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>{isSubmitting ? 'Resetting...' : 'Reset Password'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
