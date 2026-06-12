'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { getAvailableModels } from '@/lib/llm/gateway';

export default function ModelsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [selectedModel, setSelectedModel] = useState('gemini');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [testPrompt, setTestPrompt] = useState('');
  const [testResult, setTestResult] = useState('');
  const [testing, setTesting] = useState(false);
  const models = getAvailableModels();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const handleTest = () => {
    if (!testPrompt.trim()) return;
    setTesting(true);
    setTestResult('');

    setTimeout(() => {
      setTestResult(`**Model:** ${models.find((m) => m.key === selectedModel)?.name}\n**Temperature:** ${temperature}\n**Max Tokens:** ${maxTokens}\n\n---\n\nThis is a simulated response from the ${models.find((m) => m.key === selectedModel)?.name} model.\n\nIn production, this would connect to the actual API and return a real response. The response quality and style would vary based on the temperature and token settings you've configured.\n\n**Response generated in:** 0.8s\n**Tokens used:** ${Math.floor(Math.random() * 500) + 100}`);
      setTesting(false);
    }, 2000);
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="AI Models" subtitle="Configure and test AI models" />
        <div className="app-content fade-in">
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
                    {selectedModel === model.key && (
                      <i className="bi bi-check-circle-fill" style={{ color: 'var(--brand-primary-light)' }}></i>
                    )}
                  </div>
                ))}
                <div className="mt-3 p-3 rounded" style={{ background: 'var(--bg-glass)', border: '1px dashed var(--border-color)' }}>
                  <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-plus-circle"></i>
                    <span>Add Custom Model (Coming Soon)</span>
                  </div>
                </div>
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
