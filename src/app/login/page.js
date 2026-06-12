'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Demo login
  const handleDemo = async () => {
    setError('');
    setLoading(true);
    try {
      await login('demo@aiassistant.com', 'demo123');
      router.push('/dashboard');
    } catch (err) {
      setError('Demo login not available. Please register a new account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100" style={{ background: 'var(--gradient-dark)' }}>
      {/* Decorative background orbs */}
      <div style={{
        position: 'fixed',
        top: '10%',
        left: '15%',
        width: 400,
        height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed',
        bottom: '10%',
        right: '15%',
        width: 500,
        height: 500,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6, 182, 212, 0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: 440, padding: '0 20px' }}>
        {/* Logo */}
        <div className="text-center mb-4">
          <div className="sidebar-brand-icon mx-auto mb-3" style={{ width: 56, height: 56, fontSize: '1.6rem' }}>
            🧠
          </div>
          <h1 className="h3 fw-bold mb-1">Welcome back</h1>
          <p className="text-muted">Sign in to your AI Learning Assistant</p>
        </div>

        {/* Login Card */}
        <div className="glass-card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-danger py-2 px-3" style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--brand-danger)',
                fontSize: '0.9rem',
              }}>
                <i className="bi bi-exclamation-circle me-2"></i>{error}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label" htmlFor="login-email">Email</label>
              <div className="position-relative">
                <input
                  type="email"
                  className="form-control"
                  id="login-email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: 40 }}
                />
                <i className="bi bi-envelope position-absolute" style={{
                  left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}></i>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="position-relative">
                <input
                  type="password"
                  className="form-control"
                  id="login-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingLeft: 40 }}
                />
                <i className="bi bi-lock position-absolute" style={{
                  left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}></i>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 mb-3"
              disabled={loading}
              id="login-submit"
            >
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>
              ) : (
                'Sign In'
              )}
            </button>

            <button
              type="button"
              className="btn btn-ghost w-100"
              onClick={handleDemo}
              disabled={loading}
              id="login-demo"
            >
              <i className="bi bi-play-circle me-2"></i>Try Demo
            </button>
          </form>

          <hr style={{ borderColor: 'var(--border-color)', margin: '24px 0' }} />

          <p className="text-center text-muted mb-0" style={{ fontSize: '0.9rem' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-decoration-none" style={{ color: 'var(--brand-primary-light)' }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
