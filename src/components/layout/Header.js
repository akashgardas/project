'use client';

import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { getAvailableModels } from '@/lib/llm/gateway';

export default function Header({ title, subtitle }) {
  const { user } = useAuth();
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini');
  const models = getAvailableModels();

  return (
    <header className="app-header">
      <div className="app-header-left">
        <div>
          <h1 className="page-title" id="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="app-header-right">
        {/* Model Selector */}
        <div className="position-relative">
          <button
            className="btn-ghost d-flex align-items-center gap-2"
            onClick={() => setShowModelPicker(!showModelPicker)}
            id="model-selector-btn"
          >
            <i className="bi bi-cpu"></i>
            <span className="d-none d-sm-inline">
              {models.find((m) => m.key === selectedModel)?.name || 'Gemini'}
            </span>
            <i className="bi bi-chevron-down" style={{ fontSize: '0.7rem' }}></i>
          </button>

          {showModelPicker && (
            <div
              className="dropdown-menu show"
              style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: 8,
                minWidth: 240,
              }}
            >
              {models.map((model) => (
                <button
                  key={model.key}
                  className={`dropdown-item d-flex align-items-center gap-2 ${selectedModel === model.key ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedModel(model.key);
                    setShowModelPicker(false);
                    localStorage.setItem('selected-model', model.key);
                  }}
                  id={`model-option-${model.key}`}
                >
                  <span style={{ color: model.color }}>{model.icon}</span>
                  <div>
                    <div style={{ fontWeight: 500 }}>{model.name}</div>
                    <small className="text-muted">{model.description}</small>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <button className="btn-icon" id="notifications-btn" aria-label="Notifications">
          <i className="bi bi-bell"></i>
        </button>

        {/* User info */}
        <div className="d-none d-md-flex align-items-center gap-2">
          <div className="sidebar-avatar" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
