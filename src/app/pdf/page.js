'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';

export default function PDFPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [query, setQuery] = useState('');
  const [answers, setAnswers] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [querying, setQuerying] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleFile = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }
    setUploading(true);
    // Simulate upload (replace with actual API call)
    setTimeout(() => {
      const newDoc = {
        id: Date.now().toString(),
        filename: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        uploadedAt: new Date().toISOString(),
        chunks: Math.floor(Math.random() * 20) + 5,
      };
      setDocuments((prev) => [newDoc, ...prev]);
      setSelectedDoc(newDoc);
      setUploading(false);
    }, 2000);
  };

  const handleQuery = async () => {
    if (!query.trim() || !selectedDoc) return;
    setQuerying(true);

    setTimeout(() => {
      setAnswers((prev) => [
        {
          id: Date.now().toString(),
          question: query,
          answer: `Based on the content of **${selectedDoc.filename}**, here's what I found:\n\nThe document discusses several key concepts related to your question. The relevant section mentions that this topic is covered in detail with examples and practical applications.\n\n**Key findings:**\n- The concept is well-documented in sections 3.2 and 4.1\n- Several examples demonstrate the practical usage\n- The author recommends a step-by-step approach\n\n*Source: ${selectedDoc.filename}, Pages 12-15*`,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
      setQuery('');
      setQuerying(false);
    }, 2000);
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="PDF Knowledge Assistant" subtitle="Upload PDFs and ask questions" />
        <div className="app-content fade-in">
          <div className="pdf-layout">
            {/* Left: Documents List + Upload */}
            <div style={{ width: '35%', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Upload Zone */}
              <div
                className={`pdf-upload-zone ${dragActive ? 'dragging' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                id="pdf-upload-zone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  hidden
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  id="pdf-file-input"
                />
                {uploading ? (
                  <>
                    <div className="spinner mx-auto mb-3" style={{ width: 40, height: 40 }}></div>
                    <p className="text-muted">Processing PDF...</p>
                  </>
                ) : (
                  <>
                    <div className="pdf-upload-icon">📄</div>
                    <h5 className="fw-semibold mb-2">Drop your PDF here</h5>
                    <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
                      or click to browse • Max 50MB
                    </p>
                  </>
                )}
              </div>

              {/* Documents List */}
              <div className="glass-card" style={{ flex: 1, overflow: 'auto' }}>
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-folder2-open me-2"></i>
                  Your Documents ({documents.length})
                </h6>
                {documents.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted" style={{ fontSize: '0.85rem' }}>No documents yet. Upload a PDF to get started.</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <div
                      key={doc.id}
                      className={`d-flex align-items-center gap-3 p-2 rounded mb-2`}
                      style={{
                        cursor: 'pointer',
                        background: selectedDoc?.id === doc.id ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                        border: `1px solid ${selectedDoc?.id === doc.id ? 'rgba(99, 102, 241, 0.3)' : 'transparent'}`,
                        transition: 'all 0.2s',
                      }}
                      onClick={() => setSelectedDoc(doc)}
                    >
                      <i className="bi bi-file-earmark-pdf-fill" style={{ color: '#ef4444', fontSize: '1.4rem' }}></i>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div className="truncate fw-medium" style={{ fontSize: '0.9rem' }}>{doc.filename}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{doc.size} • {doc.chunks} chunks</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right: Query Panel */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Query Input */}
              <div className="glass-card">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-search me-2"></i>
                  Ask about your document
                </h6>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={selectedDoc ? `Ask about ${selectedDoc.filename}...` : 'Select a document first...'}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
                    disabled={!selectedDoc || querying}
                    id="pdf-query-input"
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleQuery}
                    disabled={!query.trim() || !selectedDoc || querying}
                    id="pdf-query-btn"
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {querying ? <span className="spinner-border spinner-border-sm"></span> : <><i className="bi bi-send me-1"></i>Ask</>}
                  </button>
                </div>
              </div>

              {/* Answers */}
              <div className="glass-card" style={{ flex: 1, overflow: 'auto' }}>
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-lightbulb me-2"></i>
                  Answers
                </h6>
                {answers.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🔍</div>
                    <div className="empty-state-title">No queries yet</div>
                    <div className="empty-state-text">Upload a PDF and ask questions to get AI-powered answers based on the document content.</div>
                  </div>
                ) : (
                  answers.map((a) => (
                    <div key={a.id} className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <div className="d-flex align-items-start gap-2 mb-2">
                        <span className="badge badge-primary">Q</span>
                        <span className="fw-medium">{a.question}</span>
                      </div>
                      <div style={{ paddingLeft: 32, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                        {a.answer}
                      </div>
                      <div className="text-muted mt-2" style={{ paddingLeft: 32, fontSize: '0.75rem' }}>
                        {new Date(a.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
