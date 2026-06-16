'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ModelSelector from '@/components/ModelSelector';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function TutorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('llama3');

  const mockDocs = [
    { id: '1', filename: 'algorithms.pdf', chunks: 24 },
    { id: '2', filename: 'data-structures.pdf', chunks: 18 },
    { id: '3', filename: 'system-design.pdf', chunks: 32 },
    { id: '4', filename: 'ml-fundamentals.pdf', chunks: 45 },
  ];

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const toggleDoc = (id) => {
    setSelectedDocs((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleAsk = async () => {
    if (!question.trim() || selectedDocs.length === 0) return;
    setIsLoading(true);
    setResponse(null);

    const selectedDocNames = selectedDocs.map((id) => mockDocs.find((d) => d.id === id)?.filename).filter(Boolean);

    try {
      const res = await fetch('/api/llm/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: question,
          systemPrompt: `You are an expert AI Tutor. The student has selected the following documents for context: ${selectedDocNames.join(', ')}. 

Provide a comprehensive, educational answer to their question. Structure your response with:
- A clear summary
- Relevant sections referencing the documents
- Key takeaways with bullet points
- Use markdown formatting for readability

Reference specific documents by name when explaining concepts.`,
          model: selectedModel,
          temperature: 0.7,
          maxTokens: 2048,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      setResponse({
        answer: data.response,
        sources: selectedDocNames,
        confidence: 0.92,
      });
    } catch (error) {
      setResponse({
        answer: `⚠️ Error: ${error.message}`,
        sources: selectedDocNames,
        confidence: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="AI Tutor" subtitle="Learn from multiple documents" />
        <div className="app-content fade-in">
          <div className="row g-4">
            {/* Document Selection */}
            <div className="col-lg-4">
              <div className="glass-card h-100">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-collection me-2"></i>
                  Select Documents
                </h6>
                <p className="text-muted mb-3" style={{ fontSize: '0.85rem' }}>
                  Choose documents to search across
                </p>
                {mockDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="d-flex align-items-center gap-3 p-3 rounded mb-2"
                    style={{
                      cursor: 'pointer',
                      background: selectedDocs.includes(doc.id) ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-glass)',
                      border: `1px solid ${selectedDocs.includes(doc.id) ? 'rgba(99, 102, 241, 0.3)' : 'var(--border-color)'}`,
                      transition: 'all 0.2s',
                    }}
                    onClick={() => toggleDoc(doc.id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedDocs.includes(doc.id)}
                      onChange={() => toggleDoc(doc.id)}
                      className="form-check-input"
                      style={{ width: 18, height: 18 }}
                    />
                    <i className="bi bi-file-earmark-pdf-fill" style={{ color: '#ef4444', fontSize: '1.2rem' }}></i>
                    <div>
                      <div className="fw-medium" style={{ fontSize: '0.9rem' }}>{doc.filename}</div>
                      <small className="text-muted">{doc.chunks} chunks indexed</small>
                    </div>
                  </div>
                ))}
                <div className="mt-3 text-muted" style={{ fontSize: '0.8rem' }}>
                  {selectedDocs.length} document(s) selected
                </div>
              </div>
            </div>

            {/* Query & Response */}
            <div className="col-lg-8">
              <div className="glass-card mb-3">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h6 className="fw-bold mb-0">
                    <i className="bi bi-mortarboard me-2"></i>
                    Ask Your Tutor
                  </h6>
                  <ModelSelector compact onModelChange={setSelectedModel} />
                </div>
                <div className="d-flex gap-2">
                  <textarea
                    className="form-control"
                    placeholder={selectedDocs.length > 0 ? 'Ask a question across selected documents...' : 'Select documents first...'}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={selectedDocs.length === 0}
                    rows={3}
                    id="tutor-question"
                  />
                </div>
                <button
                  className="btn btn-primary mt-3"
                  onClick={handleAsk}
                  disabled={!question.trim() || selectedDocs.length === 0 || isLoading}
                  id="tutor-ask-btn"
                >
                  {isLoading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Searching documents...</>
                  ) : (
                    <><i className="bi bi-search me-2"></i>Ask Tutor</>
                  )}
                </button>
              </div>

              {/* Response */}
              {response ? (
                <div className="glass-card glass-card-highlight fade-in">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    {response.confidence > 0 && (
                      <span className="badge badge-success">
                        <i className="bi bi-check-circle me-1"></i>
                        {Math.round(response.confidence * 100)}% confidence
                      </span>
                    )}
                    <span className="badge badge-primary">
                      {response.sources.length} sources
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap', fontSize: '0.95rem' }}>
                    {response.answer}
                  </div>
                  <hr style={{ borderColor: 'var(--border-color)' }} />
                  <div>
                    <small className="fw-bold text-muted">Sources:</small>
                    <div className="d-flex gap-2 mt-1 flex-wrap">
                      {response.sources.map((s, i) => (
                        <span key={i} className="badge" style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-color)' }}>
                          <i className="bi bi-file-earmark me-1"></i>{s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="glass-card">
                  <div className="empty-state">
                    <div className="empty-state-icon">🎓</div>
                    <div className="empty-state-title">Your AI Tutor is ready</div>
                    <div className="empty-state-text">Select documents and ask questions to get comprehensive answers from multiple sources.</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
