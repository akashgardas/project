'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

const features = [
  {
    href: '/chat',
    icon: 'bi-chat-dots-fill',
    title: 'AI Chat',
    desc: 'Have intelligent conversations with AI',
    color: '#6366f1',
    bg: 'rgba(99, 102, 241, 0.1)',
  },
  {
    href: '/pdf',
    icon: 'bi-file-earmark-pdf-fill',
    title: 'PDF Assistant',
    desc: 'Upload PDFs and ask questions about them',
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.1)',
  },
  {
    href: '/tutor',
    icon: 'bi-mortarboard-fill',
    title: 'AI Tutor',
    desc: 'Learn from multiple documents at once',
    color: '#06b6d4',
    bg: 'rgba(6, 182, 212, 0.1)',
  },
  {
    href: '/playground',
    icon: 'bi-code-slash',
    title: 'Code Playground',
    desc: 'Write and execute code with AI help',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.1)',
  },
  {
    href: '/interview',
    icon: 'bi-clipboard2-check-fill',
    title: 'Interview Prep',
    desc: 'Practice with AI-generated questions',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.1)',
  },
  {
    href: '/voice',
    icon: 'bi-mic-fill',
    title: 'Voice Mentor',
    desc: 'Talk to your AI coding mentor',
    color: '#8b5cf6',
    bg: 'rgba(139, 92, 246, 0.1)',
  },
];

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="Dashboard" subtitle={`Welcome back, ${user.name || 'Student'}`} />
        <div className="app-content fade-in">
          {/* Stats Row */}
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-purple"><i className="bi bi-chat-dots"></i></div>
                <div>
                  <div className="stat-value">24</div>
                  <div className="stat-label">Conversations</div>
                  <div className="stat-trend up">↑ 12% this week</div>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-cyan"><i className="bi bi-file-earmark-pdf"></i></div>
                <div>
                  <div className="stat-value">8</div>
                  <div className="stat-label">Documents</div>
                  <div className="stat-trend up">↑ 3 new</div>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-green"><i className="bi bi-code-slash"></i></div>
                <div>
                  <div className="stat-value">156</div>
                  <div className="stat-label">Code Runs</div>
                  <div className="stat-trend up">↑ 28% this month</div>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-amber"><i className="bi bi-trophy"></i></div>
                <div>
                  <div className="stat-value">89%</div>
                  <div className="stat-label">Avg Score</div>
                  <div className="stat-trend up">↑ 5% improvement</div>
                </div>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <h2 className="h5 fw-bold mb-3">
            <i className="bi bi-grid-3x3-gap-fill me-2 text-gradient"></i>
            Quick Access
          </h2>
          <div className="row g-3 mb-4">
            {features.map((f) => (
              <div key={f.href} className="col-sm-6 col-lg-4">
                <Link href={f.href} className="text-decoration-none">
                  <div className="glass-card glow-border h-100" style={{ cursor: 'pointer' }}>
                    <div className="d-flex align-items-start gap-3">
                      <div style={{
                        width: 48, height: 48, borderRadius: 'var(--radius-md)',
                        background: f.bg, color: f.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.3rem', flexShrink: 0,
                      }}>
                        <i className={`bi ${f.icon}`}></i>
                      </div>
                      <div>
                        <h3 className="h6 fw-bold mb-1" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
                        <p className="mb-0" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{f.desc}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <h2 className="h5 fw-bold mb-3">
            <i className="bi bi-clock-history me-2 text-gradient"></i>
            Recent Activity
          </h2>
          <div className="glass-card">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Type</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><i className="bi bi-chat-dots me-2" style={{ color: '#6366f1' }}></i>Chat: Machine Learning Basics</td>
                    <td><span className="badge badge-primary">Chat</span></td>
                    <td className="text-muted">2 hours ago</td>
                    <td><span className="badge badge-success">Completed</span></td>
                  </tr>
                  <tr>
                    <td><i className="bi bi-file-earmark-pdf me-2" style={{ color: '#ef4444' }}></i>Uploaded: algorithms.pdf</td>
                    <td><span className="badge badge-danger" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>PDF</span></td>
                    <td className="text-muted">5 hours ago</td>
                    <td><span className="badge badge-success">Processed</span></td>
                  </tr>
                  <tr>
                    <td><i className="bi bi-code-slash me-2" style={{ color: '#10b981' }}></i>Python: Binary Search Implementation</td>
                    <td><span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>Code</span></td>
                    <td className="text-muted">Yesterday</td>
                    <td><span className="badge badge-success">Passed</span></td>
                  </tr>
                  <tr>
                    <td><i className="bi bi-clipboard2-check me-2" style={{ color: '#f59e0b' }}></i>Interview: Data Structures</td>
                    <td><span className="badge badge-warning">Interview</span></td>
                    <td className="text-muted">2 days ago</td>
                    <td><span className="badge" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>Score: 85%</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
