'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100" style={{ background: 'var(--gradient-dark)' }}>
      {/* Decorative orbs */}
      <div style={{
        position: 'fixed', top: '20%', right: '10%', width: 350, height: 350, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '15%', left: '10%', width: 450, height: 450, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6, 182, 212, 0.06) 0%, transparent 70%)', pointerEvents: 'none',
      }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: 440, padding: '0 20px' }}>
        <div className="text-center mb-4">
          <div className="sidebar-brand-icon mx-auto mb-3" style={{ width: 56, height: 56, fontSize: '1.6rem' }}>🧠</div>
          <h1 className="h3 fw-bold mb-1">Create Account</h1>
          <p className="text-muted">Start your AI-powered learning journey</p>
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-danger py-2 px-3" style={{
                background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: 'var(--radius-md)', color: 'var(--brand-danger)', fontSize: '0.9rem',
              }}>
                <i className="bi bi-exclamation-circle me-2"></i>{error}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label" htmlFor="register-name">Full Name</label>
              <div className="position-relative">
                <input type="text" className="form-control" id="register-name" placeholder="John Doe"
                  value={name} onChange={(e) => setName(e.target.value)} required style={{ paddingLeft: 40 }} />
                <i className="bi bi-person position-absolute" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="register-email">Email</label>
              <div className="position-relative">
                <input type="email" className="form-control" id="register-email" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} required style={{ paddingLeft: 40 }} />
                <i className="bi bi-envelope position-absolute" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="register-password">Password</label>
              <div className="position-relative">
                <input type="password" className="form-control" id="register-password" placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} style={{ paddingLeft: 40 }} />
                <i className="bi bi-lock position-absolute" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="register-confirm-password">Confirm Password</label>
              <div className="position-relative">
                <input type="password" className="form-control" id="register-confirm-password" placeholder="••••••••"
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required style={{ paddingLeft: 40 }} />
                <i className="bi bi-shield-check position-absolute" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 mb-3" disabled={loading} id="register-submit">
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating account...</> : 'Create Account'}
            </button>
          </form>

          <hr style={{ borderColor: 'var(--border-color)', margin: '24px 0' }} />

          <p className="text-center text-muted mb-0" style={{ fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link href="/login" className="text-decoration-none" style={{ color: 'var(--brand-primary-light)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
