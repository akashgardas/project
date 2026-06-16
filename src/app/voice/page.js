'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ModelSelector from '@/components/ModelSelector';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';

export default function VoicePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState([]);
  const [waveformBars] = useState(Array.from({ length: 30 }, () => Math.random()));
  const recordingTimer = useRef(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedModel, setSelectedModel] = useState('llama3');

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const startRecording = () => {
    setIsRecording(true);
    setTranscript('');
    setAiResponse('');
    setRecordingTime(0);
    recordingTimer.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    clearInterval(recordingTimer.current);
    setIsProcessing(true);

    // Simulate speech-to-text (browser API concern — not LLM)
    setTimeout(() => {
      const mockTranscript = 'Can you explain how binary search works and when should I use it instead of linear search?';
      setTranscript(mockTranscript);
      setIsProcessing(false);

      // Generate real AI response via Ollama
      generateAiResponse(mockTranscript);
    }, 2000);
  };

  const generateAiResponse = async (userQuestion) => {
    setIsGenerating(true);

    try {
      const res = await fetch('/api/llm/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userQuestion,
          systemPrompt: 'You are a voice-based AI coding mentor. Provide clear, spoken-style explanations that are educational and easy to follow. Use bullet points and bold text for key concepts. Keep the response concise but thorough.',
          model: selectedModel,
          temperature: 0.7,
          maxTokens: 1024,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const response = data.response;
      setAiResponse(response);
      setHistory((prev) => [{
        id: Date.now(),
        transcript: userQuestion,
        response,
        timestamp: new Date().toISOString(),
      }, ...prev]);

      // Simulate text-to-speech playback indicator
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 5000);
    } catch (error) {
      setAiResponse(`⚠️ Error: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="Voice Coding Mentor" subtitle="Talk to your AI mentor" />
        <div className="app-content fade-in">
          <div className="row g-4">
            {/* Voice Interface */}
            <div className="col-lg-7">
              <div className="glass-card text-center mb-4">
                {/* Model Selector */}
                <div className="d-flex justify-content-end mb-3">
                  <ModelSelector compact onModelChange={setSelectedModel} />
                </div>

                {/* Recording Button */}
                <div className="voice-recorder">
                  <button
                    className={`voice-btn ${isRecording ? 'recording' : ''}`}
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isProcessing || isGenerating}
                    id="voice-record-btn"
                  >
                    <i className={`bi ${isRecording ? 'bi-stop-fill' : 'bi-mic-fill'}`}></i>
                  </button>

                  {isRecording && (
                    <>
                      <div className="text-danger fw-semibold mb-2" style={{ fontSize: '0.9rem' }}>
                        <span className="me-2" style={{ animation: 'pulse 1s infinite' }}>●</span>
                        Recording {formatTime(recordingTime)}
                      </div>
                      {/* Waveform */}
                      <div className="waveform">
                        {waveformBars.map((h, i) => (
                          <div
                            key={i}
                            className="waveform-bar"
                            style={{ animationDelay: `${i * 0.05}s`, height: `${h * 40 + 8}px` }}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  {!isRecording && !isProcessing && !isGenerating && !transcript && (
                    <p className="text-muted mt-3" style={{ fontSize: '0.9rem' }}>
                      Click the microphone to start speaking
                    </p>
                  )}

                  {isProcessing && (
                    <div className="mt-3">
                      <div className="spinner mx-auto mb-2"></div>
                      <p className="text-muted" style={{ fontSize: '0.85rem' }}>Processing speech...</p>
                    </div>
                  )}

                  {isGenerating && (
                    <div className="mt-3">
                      <div className="spinner mx-auto mb-2"></div>
                      <p className="text-muted" style={{ fontSize: '0.85rem' }}>🤖 Generating AI response...</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Transcript */}
              {transcript && (
                <div className="glass-card mb-4 fade-in">
                  <h6 className="fw-bold mb-2">
                    <i className="bi bi-chat-right-text me-2 text-gradient"></i>Your Question
                  </h6>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{transcript}</p>
                </div>
              )}

              {/* AI Response */}
              {aiResponse && (
                <div className="glass-card glass-card-highlight fade-in">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h6 className="fw-bold mb-0">
                      <i className="bi bi-robot me-2 text-gradient"></i>AI Mentor Response
                    </h6>
                    {isSpeaking && (
                      <span className="badge badge-primary">
                        <i className="bi bi-volume-up me-1"></i>Speaking...
                      </span>
                    )}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap', fontSize: '0.95rem' }}>
                    {aiResponse}
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-ghost btn-sm" id="replay-audio">
                      <i className="bi bi-arrow-repeat me-1"></i>Replay
                    </button>
                    <button className="btn btn-ghost btn-sm" id="copy-response">
                      <i className="bi bi-clipboard me-1"></i>Copy
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* History */}
            <div className="col-lg-5">
              <div className="glass-card h-100">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-clock-history me-2"></i>
                  Conversation History
                </h6>
                {history.length === 0 ? (
                  <div className="empty-state" style={{ padding: '40px 20px' }}>
                    <div className="empty-state-icon">🎙️</div>
                    <div className="empty-state-title">No conversations yet</div>
                    <div className="empty-state-text">Start speaking to build your conversation history</div>
                  </div>
                ) : (
                  history.map((h) => (
                    <div key={h.id} className="mb-3 pb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <i className="bi bi-mic-fill" style={{ color: 'var(--brand-primary-light)', fontSize: '0.8rem' }}></i>
                        <span className="fw-medium truncate" style={{ fontSize: '0.85rem' }}>{h.transcript}</span>
                      </div>
                      <div className="text-muted truncate" style={{ fontSize: '0.8rem', paddingLeft: 20 }}>
                        {h.response.substring(0, 100)}...
                      </div>
                      <small className="text-muted" style={{ paddingLeft: 20, fontSize: '0.7rem' }}>
                        {new Date(h.timestamp).toLocaleTimeString()}
                      </small>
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
