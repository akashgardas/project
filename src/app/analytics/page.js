'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function AnalyticsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  if (loading || !user) return null;

  // Mock chart data
  const chartData = [30, 45, 28, 62, 55, 78, 42, 90, 65, 73, 85, 95, 68, 52];
  const maxVal = Math.max(...chartData);
  const activityData = [
    { label: 'Mon', value: 12 },
    { label: 'Tue', value: 19 },
    { label: 'Wed', value: 8 },
    { label: 'Thu', value: 25 },
    { label: 'Fri', value: 22 },
    { label: 'Sat', value: 15 },
    { label: 'Sun', value: 10 },
  ];
  const maxActivity = Math.max(...activityData.map((d) => d.value));

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="Analytics Dashboard" subtitle="Track your learning progress" />
        <div className="app-content fade-in">
          {/* Time Range Selector */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="fw-bold mb-0">Overview</h5>
            <div className="d-flex gap-1">
              {['24h', '7d', '30d', '90d'].map((t) => (
                <button
                  key={t}
                  className={`btn btn-sm ${timeRange === t ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setTimeRange(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-purple"><i className="bi bi-people"></i></div>
                <div>
                  <div className="stat-value">1,247</div>
                  <div className="stat-label">Total Users</div>
                  <div className="stat-trend up">↑ 18% vs last period</div>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-green"><i className="bi bi-person-check"></i></div>
                <div>
                  <div className="stat-value">342</div>
                  <div className="stat-label">Active Users</div>
                  <div className="stat-trend up">↑ 24% vs last period</div>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-cyan"><i className="bi bi-question-circle"></i></div>
                <div>
                  <div className="stat-value">8,432</div>
                  <div className="stat-label">Questions Asked</div>
                  <div className="stat-trend up">↑ 32% vs last period</div>
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="stat-card">
                <div className="stat-icon stat-icon-amber"><i className="bi bi-lightning"></i></div>
                <div>
                  <div className="stat-value">1.2s</div>
                  <div className="stat-label">Avg Response Time</div>
                  <div className="stat-trend up">↓ 15% faster</div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            {/* Response Time Chart */}
            <div className="col-lg-8">
              <div className="glass-card">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h6 className="fw-bold mb-0"><i className="bi bi-graph-up me-2"></i>Response Time Trend</h6>
                  <span className="badge badge-success">-15% avg</span>
                </div>
                {/* Simple CSS chart */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 200, padding: '0 10px' }}>
                  {chartData.map((val, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${(val / maxVal) * 100}%`,
                        background: `linear-gradient(to top, var(--brand-primary), var(--brand-secondary))`,
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.5s ease',
                        opacity: 0.7 + (val / maxVal) * 0.3,
                        minWidth: 8,
                      }}
                      title={`${val}ms`}
                    />
                  ))}
                </div>
                <div className="d-flex justify-content-between mt-2 text-muted" style={{ fontSize: '0.7rem' }}>
                  <span>7 days ago</span>
                  <span>Today</span>
                </div>
              </div>
            </div>

            {/* Activity Breakdown */}
            <div className="col-lg-4">
              <div className="glass-card h-100">
                <h6 className="fw-bold mb-4"><i className="bi bi-bar-chart me-2"></i>Weekly Activity</h6>
                {activityData.map((d) => (
                  <div key={d.label} className="d-flex align-items-center gap-3 mb-3">
                    <span className="text-muted" style={{ width: 30, fontSize: '0.8rem' }}>{d.label}</span>
                    <div style={{ flex: 1, height: 8, background: 'var(--bg-glass)', borderRadius: 4 }}>
                      <div style={{
                        width: `${(d.value / maxActivity) * 100}%`,
                        height: '100%',
                        background: 'var(--gradient-primary)',
                        borderRadius: 4,
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                    <span className="fw-medium" style={{ width: 24, fontSize: '0.8rem', textAlign: 'right' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Topics & Reports */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="glass-card">
                <h6 className="fw-bold mb-3"><i className="bi bi-tags me-2"></i>Popular Topics</h6>
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Topic</th>
                        <th>Questions</th>
                        <th>Trend</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { topic: 'Data Structures', count: 1250, trend: '+15%' },
                        { topic: 'Machine Learning', count: 980, trend: '+28%' },
                        { topic: 'System Design', count: 756, trend: '+8%' },
                        { topic: 'Algorithms', count: 642, trend: '+12%' },
                        { topic: 'Web Development', count: 534, trend: '+5%' },
                      ].map((t) => (
                        <tr key={t.topic}>
                          <td className="fw-medium">{t.topic}</td>
                          <td>{t.count.toLocaleString()}</td>
                          <td className="stat-trend up">{t.trend}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="glass-card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0"><i className="bi bi-download me-2"></i>Reports</h6>
                  <button className="btn btn-ghost btn-sm" id="generate-report-btn">
                    <i className="bi bi-file-earmark-bar-graph me-1"></i>Generate
                  </button>
                </div>
                {[
                  { name: 'Weekly Summary - Jun 2026', type: 'PDF', size: '2.4 MB' },
                  { name: 'Monthly Analytics - May 2026', type: 'CSV', size: '1.8 MB' },
                  { name: 'User Engagement Report', type: 'PDF', size: '3.1 MB' },
                ].map((r, i) => (
                  <div key={i} className="d-flex align-items-center gap-3 p-2 rounded mb-2" style={{ background: 'var(--bg-glass)' }}>
                    <i className={`bi ${r.type === 'PDF' ? 'bi-file-earmark-pdf' : 'bi-file-earmark-spreadsheet'}`}
                      style={{ fontSize: '1.3rem', color: r.type === 'PDF' ? '#ef4444' : '#10b981' }}></i>
                    <div style={{ flex: 1 }}>
                      <div className="fw-medium" style={{ fontSize: '0.9rem' }}>{r.name}</div>
                      <small className="text-muted">{r.type} • {r.size}</small>
                    </div>
                    <button className="btn-icon" style={{ width: 32, height: 32 }}>
                      <i className="bi bi-download" style={{ fontSize: '0.85rem' }}></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
