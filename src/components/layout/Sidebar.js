'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';

const navItems = [
  { section: 'Main' },
  { href: '/dashboard', icon: 'bi-grid-1x2-fill', label: 'Dashboard' },
  { href: '/chat', icon: 'bi-chat-dots-fill', label: 'AI Chat' },
  { section: 'Learning' },
  { href: '/pdf', icon: 'bi-file-earmark-pdf-fill', label: 'PDF Assistant' },
  { href: '/tutor', icon: 'bi-mortarboard-fill', label: 'AI Tutor' },
  { href: '/playground', icon: 'bi-code-slash', label: 'Code Playground' },
  { section: 'Practice' },
  { href: '/interview', icon: 'bi-clipboard2-check-fill', label: 'Interview Prep' },
  { href: '/voice', icon: 'bi-mic-fill', label: 'Voice Mentor' },
  { section: 'Manage' },
  { href: '/analytics', icon: 'bi-bar-chart-line-fill', label: 'Analytics' },
  { href: '/subscription', icon: 'bi-credit-card-fill', label: 'Subscription' },
  { href: '/models', icon: 'bi-cpu-fill', label: 'AI Models' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 999,
            display: 'none',
          }}
        />
      )}

      {/* Mobile toggle button */}
      <button
        className="btn-icon d-md-none"
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 1100,
        }}
        id="sidebar-mobile-toggle"
        aria-label="Toggle sidebar"
      >
        <i className={`bi ${mobileOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
      </button>

      <aside className={`app-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">🧠</div>
          {!collapsed && <span className="sidebar-brand-text">AI Assistant</span>}
          <button
            className="btn-icon ms-auto d-none d-md-flex"
            onClick={() => setCollapsed(!collapsed)}
            style={{ width: 28, height: 28, fontSize: '0.8rem' }}
            id="sidebar-collapse-toggle"
            aria-label="Collapse sidebar"
          >
            <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item, idx) => {
            if (item.section) {
              return (
                <div key={idx} className="sidebar-section-title">
                  {item.section}
                </div>
              );
            }

            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
                id={`nav-${item.href.slice(1)}`}
              >
                <span className="sidebar-link-icon">
                  <i className={`bi ${item.icon}`}></i>
                </span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'Guest'}</div>
              <div className="sidebar-user-role">{user?.role || 'Student'}</div>
            </div>
          )}
          {!collapsed && (
            <button
              className="btn-icon ms-auto"
              onClick={logout}
              style={{ width: 28, height: 28, fontSize: '0.8rem' }}
              id="sidebar-logout"
              aria-label="Logout"
              title="Logout"
            >
              <i className="bi bi-box-arrow-right"></i>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
