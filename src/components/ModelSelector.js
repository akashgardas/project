'use client';

import { useState, useEffect, useRef } from 'react';
import { getAvailableModels, getSavedModel, saveModelSelection } from '@/lib/llm/gateway';

/**
 * Reusable model selector dropdown with localStorage persistence.
 * Remembers the user's last selected model across pages and sessions.
 * 
 * Props:
 *   onModelChange(modelKey) — called whenever the model selection changes
 *   compact — if true, renders a smaller inline selector
 */
export default function ModelSelector({ onModelChange, compact = false }) {
  const models = getAvailableModels();
  const [selectedModel, setSelectedModel] = useState('llama3');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Load saved model on mount
  useEffect(() => {
    const saved = getSavedModel();
    setSelectedModel(saved);
    if (onModelChange) onModelChange(saved);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (key) => {
    setSelectedModel(key);
    saveModelSelection(key);
    setIsOpen(false);
    if (onModelChange) onModelChange(key);
  };

  const current = models.find((m) => m.key === selectedModel) || models[0];

  if (compact) {
    return (
      <div className="model-selector-compact" ref={dropdownRef}>
        <button
          className="model-selector-btn-compact"
          onClick={() => setIsOpen(!isOpen)}
          id="model-selector-compact"
          type="button"
        >
          <span className="model-icon-sm">{current.icon}</span>
          <span className="model-name-sm">{current.name}</span>
          <i className={`bi bi-chevron-${isOpen ? 'up' : 'down'}`} style={{ fontSize: '0.65rem', opacity: 0.6 }}></i>
        </button>
        {isOpen && (
          <div className="model-dropdown">
            {models.map((model) => (
              <button
                key={model.key}
                className={`model-dropdown-item ${selectedModel === model.key ? 'active' : ''}`}
                onClick={() => handleSelect(model.key)}
                type="button"
              >
                <span className="model-icon-sm">{model.icon}</span>
                <div className="model-dropdown-info">
                  <div className="model-dropdown-name">{model.name}</div>
                  <div className="model-dropdown-desc">{model.description}</div>
                </div>
                {selectedModel === model.key && (
                  <i className="bi bi-check-circle-fill" style={{ color: 'var(--brand-primary-light)', fontSize: '0.8rem' }}></i>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="model-selector" ref={dropdownRef}>
      <button
        className="model-selector-btn"
        onClick={() => setIsOpen(!isOpen)}
        id="model-selector"
        type="button"
      >
        <div className="model-selector-current">
          <span
            className="model-icon"
            style={{ background: `${current.color}15`, color: current.color }}
          >
            {current.icon}
          </span>
          <div>
            <div className="model-selector-label">Model</div>
            <div className="model-selector-name">{current.name}</div>
          </div>
        </div>
        <i className={`bi bi-chevron-${isOpen ? 'up' : 'down'}`} style={{ opacity: 0.5 }}></i>
      </button>
      {isOpen && (
        <div className="model-dropdown">
          {models.map((model) => (
            <button
              key={model.key}
              className={`model-dropdown-item ${selectedModel === model.key ? 'active' : ''}`}
              onClick={() => handleSelect(model.key)}
              type="button"
            >
              <span
                className="model-icon"
                style={{ background: `${model.color}15`, color: model.color }}
              >
                {model.icon}
              </span>
              <div className="model-dropdown-info">
                <div className="model-dropdown-name">{model.name}</div>
                <div className="model-dropdown-desc">{model.description}</div>
              </div>
              {selectedModel === model.key && (
                <i className="bi bi-check-circle-fill" style={{ color: 'var(--brand-primary-light)', fontSize: '0.85rem' }}></i>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
