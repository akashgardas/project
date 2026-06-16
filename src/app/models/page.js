'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ModelSelector from '@/components/ModelSelector';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { getAvailableModels, getSavedModel } from '@/lib/llm/gateway';

export default function ModelsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [selectedModel, setSelectedModel] = useState('llama3');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [testPrompt, setTestPrompt] = useState('');
  const [testResult, setTestResult] = useState('');
  const [testing, setTesting] = useState(false);
  const [models, setModels] = useState(getAvailableModels());
  const [ollamaConnected, setOllamaConnected] = useState(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  // Fetch live model status from Ollama
  useEffect(() => {
    async function fetchModels() {
      try {
        const res = await fetch('/api/models');
        const data = await res.json();
        if (data.models) setModels(data.models);
        setOllamaConnected(data.ollamaConnected ?? false);
      } catch {
        setOllamaConnected(false);
      }
    }
    fetchModels();
  }, []);

  // Load saved model
  useEffect(() => {
    const saved = getSavedModel();
    if (saved) setSelectedModel(saved);
  }, []);

  const handleTest = async () => {
    if (!testPrompt.trim()) return;
    setTesting(true);
    setTestResult('');

    try {
      const res = await fetch('/api/llm/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: testPrompt,
          model: selectedModel,
          temperature,
          maxTokens,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setTestResult(`❌ Error: ${data.error}`);
      } else {
        setTestResult(`**Model:** ${data.model}\n**Tokens:** ${data.tokens}\n\n---\n\n${data.response}`);
      }
    } catch (error) {
      setTestResult(`❌ Error: ${error.message}`);
    } finally {
      setTesting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="AI Models" subtitle="Configure and test AI models" />
        <div className="app-content fade-in">
          {/* Ollama Status Banner */}
          {ollamaConnected !== null && (
            <div
              className="d-flex align-items-center gap-2 mb-4 p-3 rounded"
              style={{
                background: ollamaConnected ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                border: `1px solid ${ollamaConnected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                fontSize: '0.85rem',
              }}
            >
              <span style={{ color: ollamaConnected ? 'var(--brand-success)' : 'var(--brand-danger)' }}>
                <i className={`bi ${ollamaConnected ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'} me-1`}></i>
                {ollamaConnected ? 'Ollama is running' : 'Ollama is not connected'}
              </span>
              {!ollamaConnected && (
                <span className="text-muted">— Run <code>ollama serve</code> to start</span>
              )}
            </div>
          )}

          <div className="row g-4">
            {/* Model Selection */}
            <div className="col-lg-5">
              <div className="glass-card mb-4">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-cpu me-2"></i>Available Models
                </h6>
                {models.map((model) => (
                  <div
                    key={model.key}
                    className="d-flex align-items-center gap-3 p-3 rounded mb-2"
                    style={{
                      cursor: 'pointer',
                      background: selectedModel === model.key ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-glass)',
                      border: `1px solid ${selectedModel === model.key ? 'rgba(99, 102, 241, 0.3)' : 'var(--border-color)'}`,
                      transition: 'all 0.2s',
                    }}
                    onClick={() => setSelectedModel(model.key)}
                    id={`select-model-${model.key}`}
                  >
                    <div style={{
                      width: 44, height: 44, borderRadius: 'var(--radius-md)',
                      background: `${model.color}15`, color: model.color,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.3rem', flexShrink: 0,
                    }}>
                      {model.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="fw-semibold" style={{ fontSize: '0.95rem' }}>{model.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>{model.description}</div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      {model.status && (
                        <span
                          className="badge"
                          style={{
                            background: model.status === 'available' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: model.status === 'available' ? 'var(--brand-success)' : 'var(--brand-danger)',
                            fontSize: '0.7rem',
                          }}
                        >
                          {model.status}
                        </span>
                      )}
                      {selectedModel === model.key && (
                        <i className="bi bi-check-circle-fill" style={{ color: 'var(--brand-primary-light)' }}></i>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Model Settings */}
              <div className="glass-card">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-sliders me-2"></i>Model Settings
                </h6>
                <div className="mb-3">
                  <label className="form-label d-flex justify-content-between">
                    <span>Temperature</span>
                    <span className="mono" style={{ color: 'var(--brand-primary-light)' }}>{temperature}</span>
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    id="temperature-slider"
                  />
                  <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.7rem' }}>
                    <span>Precise</span>
                    <span>Creative</span>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label d-flex justify-content-between">
                    <span>Max Tokens</span>
                    <span className="mono" style={{ color: 'var(--brand-primary-light)' }}>{maxTokens}</span>
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="256"
                    max="8192"
                    step="256"
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                    id="max-tokens-slider"
                  />
                </div>
                <div className="p-3 rounded" style={{ background: 'var(--bg-glass)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <i className="bi bi-info-circle me-1"></i>
                  Settings apply to all features that use this model
                </div>
              </div>
            </div>

            {/* Test Area */}
            <div className="col-lg-7">
              <div className="glass-card h-100 d-flex flex-column">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-play-circle me-2"></i>
                  Test Model
                </h6>
                <div className="mb-3">
                  <textarea
                    className="form-control"
                    placeholder="Enter a test prompt..."
                    value={testPrompt}
                    onChange={(e) => setTestPrompt(e.target.value)}
                    rows={4}
                    id="test-prompt"
                  />
                </div>
                <button
                  className="btn btn-primary mb-3"
                  onClick={handleTest}
                  disabled={!testPrompt.trim() || testing}
                  id="test-model-btn"
                  style={{ alignSelf: 'flex-start' }}
                >
                  {testing ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Testing...</>
                  ) : (
                    <><i className="bi bi-send me-2"></i>Test</>
                  )}
                </button>
                <div style={{ flex: 1, overflow: 'auto' }}>
                  {testResult ? (
                    <div className="p-3 rounded fade-in" style={{
                      background: 'var(--bg-glass)',
                      border: '1px solid var(--border-color)',
                      whiteSpace: 'pre-wrap',
                      lineHeight: 1.7,
                      fontSize: '0.9rem',
                      color: 'var(--text-secondary)',
                    }}>
                      {testResult}
                    </div>
                  ) : (
                    <div className="empty-state" style={{ padding: 40 }}>
                      <div className="empty-state-icon">🤖</div>
                      <div className="empty-state-title">Ready to test</div>
                      <div className="empty-state-text">Enter a prompt and click "Test" to see the model response</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
