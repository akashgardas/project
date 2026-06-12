'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'forever',
    features: [
      '5 AI conversations/day',
      '2 PDF uploads',
      'Basic code playground',
      '3 interview sessions/week',
      'Community support',
    ],
    limitations: [
      'No voice mentor',
      'No analytics',
      'Limited model access',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 19,
    period: '/month',
    featured: true,
    features: [
      'Unlimited AI conversations',
      'Unlimited PDF uploads',
      'Advanced code playground',
      'Unlimited interview prep',
      'Voice coding mentor',
      'Full analytics dashboard',
      'All AI models',
      'Priority support',
      'Downloadable reports',
    ],
    limitations: [],
  },
];

export default function SubscriptionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState('free');
  const [showCheckout, setShowCheckout] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('plans');

  const mockInvoices = [
    { id: 'INV-001', date: '2026-06-01', amount: 19, status: 'Paid' },
    { id: 'INV-002', date: '2026-05-01', amount: 19, status: 'Paid' },
    { id: 'INV-003', date: '2026-04-01', amount: 19, status: 'Paid' },
  ];

  const usageData = {
    conversations: { used: 42, limit: 'Unlimited' },
    pdfUploads: { used: 8, limit: 'Unlimited' },
    codeRuns: { used: 156, limit: 'Unlimited' },
    interviews: { used: 12, limit: 'Unlimited' },
  };

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const handleUpgrade = () => {
    setShowCheckout(true);
    setProcessing(true);
    setTimeout(() => {
      setCurrentPlan('premium');
      setProcessing(false);
      setShowCheckout(false);
    }, 3000);
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="Subscription" subtitle="Manage your plan" />
        <div className="app-content fade-in">
          {/* Tabs */}
          <ul className="nav nav-tabs mb-4">
            <li className="nav-item">
              <button className={`nav-link ${activeTab === 'plans' ? 'active' : ''}`} onClick={() => setActiveTab('plans')}>
                <i className="bi bi-credit-card me-2"></i>Plans
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab === 'usage' ? 'active' : ''}`} onClick={() => setActiveTab('usage')}>
                <i className="bi bi-speedometer2 me-2"></i>Usage
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab === 'invoices' ? 'active' : ''}`} onClick={() => setActiveTab('invoices')}>
                <i className="bi bi-receipt me-2"></i>Invoices
              </button>
            </li>
          </ul>

          {activeTab === 'plans' && (
            <>
              {/* Current Plan Badge */}
              <div className="glass-card mb-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-3">
                    <div className="stat-icon stat-icon-purple"><i className="bi bi-star"></i></div>
                    <div>
                      <h6 className="fw-bold mb-0">Current Plan: <span className="text-gradient">{currentPlan === 'premium' ? 'Premium' : 'Free'}</span></h6>
                      <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
                        {currentPlan === 'premium' ? 'You have full access to all features' : 'Upgrade for unlimited access'}
                      </p>
                    </div>
                  </div>
                  {currentPlan === 'premium' && (
                    <span className="badge badge-success"><i className="bi bi-check-circle me-1"></i>Active</span>
                  )}
                </div>
              </div>

              {/* Pricing Cards */}
              <div className="row g-4 justify-content-center" style={{ maxWidth: 800, margin: '0 auto' }}>
                {plans.map((plan) => (
                  <div key={plan.id} className="col-md-6">
                    <div className={`pricing-card ${plan.featured ? 'featured' : ''}`}>
                      <h4 className="fw-bold">{plan.name}</h4>
                      <div className="pricing-amount">
                        ${plan.price}
                      </div>
                      <div className="pricing-period">{plan.period}</div>
                      <ul className="pricing-features">
                        {plan.features.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                      {plan.limitations.length > 0 && (
                        <ul className="pricing-features" style={{ opacity: 0.5 }}>
                          {plan.limitations.map((l, i) => (
                            <li key={i} style={{ textDecoration: 'line-through' }}>{l}</li>
                          ))}
                        </ul>
                      )}
                      {plan.id === 'premium' ? (
                        <button
                          className="btn btn-primary w-100"
                          onClick={handleUpgrade}
                          disabled={currentPlan === 'premium' || processing}
                          id="upgrade-btn"
                        >
                          {processing ? (
                            <><span className="spinner-border spinner-border-sm me-2"></span>Processing...</>
                          ) : currentPlan === 'premium' ? (
                            <><i className="bi bi-check-circle me-2"></i>Current Plan</>
                          ) : (
                            <><i className="bi bi-rocket-takeoff me-2"></i>Upgrade Now</>
                          )}
                        </button>
                      ) : (
                        <button
                          className="btn btn-ghost w-100"
                          disabled={currentPlan === 'free'}
                          id="free-plan-btn"
                        >
                          {currentPlan === 'free' ? 'Current Plan' : 'Downgrade'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'usage' && (
            <div className="row g-3">
              {Object.entries(usageData).map(([key, data]) => (
                <div key={key} className="col-sm-6 col-xl-3">
                  <div className="glass-card text-center">
                    <div className="fw-bold text-capitalize mb-2" style={{ fontSize: '0.85rem' }}>
                      {key.replace(/([A-Z])/g, ' $1')}
                    </div>
                    <div className="stat-value text-gradient">{data.used}</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      of {data.limit}
                    </div>
                    <div style={{ height: 4, background: 'var(--bg-glass)', borderRadius: 2, marginTop: 12 }}>
                      <div style={{
                        width: typeof data.limit === 'number' ? `${(data.used / data.limit) * 100}%` : '30%',
                        height: '100%',
                        background: 'var(--gradient-primary)',
                        borderRadius: 2,
                      }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="glass-card">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockInvoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="fw-medium mono">{inv.id}</td>
                        <td className="text-muted">{inv.date}</td>
                        <td>${inv.amount}.00</td>
                        <td><span className="badge badge-success">{inv.status}</span></td>
                        <td>
                          <button className="btn-icon" style={{ width: 30, height: 30 }}>
                            <i className="bi bi-download" style={{ fontSize: '0.8rem' }}></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
