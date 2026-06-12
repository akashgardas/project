'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

const TOPICS = ['Data Structures', 'Algorithms', 'System Design', 'OOP', 'Databases', 'Networking', 'OS Concepts'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export default function InterviewPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [scores, setScores] = useState({});
  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(null);
  const [overallScore, setOverallScore] = useState(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const generateQuestions = () => {
    if (!topic) return;
    setGenerating(true);
    setQuestions([]);
    setAnswers({});
    setScores({});
    setOverallScore(null);

    setTimeout(() => {
      setQuestions([
        { id: '1', question: `Explain the time complexity of common operations in a ${topic === 'Data Structures' ? 'hash table' : 'binary search tree'} and when you would choose one over the other.`, type: 'Technical' },
        { id: '2', question: `Describe a real-world scenario where ${topic.toLowerCase()} principles directly impacted system performance. How did you approach the problem?`, type: 'Behavioral' },
        { id: '3', question: `Write pseudocode for an efficient solution to the ${topic === 'Algorithms' ? 'traveling salesman' : 'cache eviction'} problem. Explain your approach.`, type: 'Coding' },
        { id: '4', question: `What are the trade-offs between different ${topic.toLowerCase()} approaches in a distributed system? Give specific examples.`, type: 'System Design' },
        { id: '5', question: `How would you optimize a slow ${topic === 'Databases' ? 'database query' : 'algorithm'} that is affecting user experience? Walk through your debugging process.`, type: 'Problem Solving' },
      ]);
      setGenerating(false);
    }, 2000);
  };

  const evaluateAnswer = (qId) => {
    if (!answers[qId]?.trim()) return;
    setEvaluating(qId);

    setTimeout(() => {
      const score = Math.floor(Math.random() * 30) + 70;
      setScores((prev) => ({
        ...prev,
        [qId]: {
          score,
          feedback: score >= 85
            ? 'Excellent answer! You demonstrated strong understanding of the concept with relevant examples.'
            : score >= 70
            ? 'Good answer with room for improvement. Consider adding more specific examples and discussing edge cases.'
            : 'Needs improvement. Focus on the core concepts and provide concrete examples from your experience.',
        },
      }));
      setEvaluating(null);
    }, 2000);
  };

  const calculateOverall = () => {
    const scored = Object.values(scores);
    if (scored.length === 0) return;
    const avg = scored.reduce((sum, s) => sum + s.score, 0) / scored.length;
    setOverallScore(Math.round(avg));
  };

  useEffect(() => {
    if (Object.keys(scores).length === questions.length && questions.length > 0) {
      calculateOverall();
    }
  }, [scores, questions.length]);

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="Interview Preparation" subtitle="Practice with AI-generated questions" />
        <div className="app-content fade-in">
          {/* Setup */}
          <div className="glass-card mb-4">
            <div className="row align-items-end g-3">
              <div className="col-md-5">
                <label className="form-label">Topic</label>
                <select className="form-select" value={topic} onChange={(e) => setTopic(e.target.value)} id="interview-topic">
                  <option value="">Select a topic...</option>
                  {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Difficulty</label>
                <div className="d-flex gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d}
                      className={`btn btn-sm flex-fill ${difficulty === d ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setDifficulty(d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-md-4">
                <button
                  className="btn btn-primary w-100"
                  onClick={generateQuestions}
                  disabled={!topic || generating}
                  id="generate-questions-btn"
                >
                  {generating ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Generating...</>
                  ) : (
                    <><i className="bi bi-stars me-2"></i>Generate Questions</>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Overall Score */}
          {overallScore !== null && (
            <div className="glass-card glass-card-highlight mb-4 text-center fade-in">
              <h5 className="fw-bold mb-3">Interview Score</h5>
              <div className={`score-display mx-auto mb-3 ${overallScore >= 85 ? 'score-high' : overallScore >= 70 ? 'score-medium' : 'score-low'}`}>
                {overallScore}%
              </div>
              <p className="text-muted mb-3">
                {overallScore >= 85 ? '🎉 Excellent performance! You\'re well prepared.' :
                 overallScore >= 70 ? '👍 Good job! Keep practicing to improve.' :
                 '📚 Keep studying! Review the feedback and try again.'}
              </p>
              <button className="btn btn-ghost" id="download-report-btn">
                <i className="bi bi-download me-2"></i>Download Report (PDF)
              </button>
            </div>
          )}

          {/* Questions */}
          {questions.map((q, idx) => (
            <div key={q.id} className="question-card fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
              <div className="d-flex align-items-start justify-content-between mb-3">
                <div>
                  <div className="question-number">Question {idx + 1}</div>
                  <span className="badge badge-primary">{q.type}</span>
                </div>
                {scores[q.id] && (
                  <div className={`score-display ${scores[q.id].score >= 85 ? 'score-high' : scores[q.id].score >= 70 ? 'score-medium' : 'score-low'}`}
                    style={{ width: 56, height: 56, fontSize: '1rem' }}>
                    {scores[q.id].score}%
                  </div>
                )}
              </div>

              <p className="fw-medium mb-3" style={{ fontSize: '1rem', lineHeight: 1.6 }}>{q.question}</p>

              <textarea
                className="form-control mb-3"
                placeholder="Type your answer here..."
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                rows={4}
                id={`answer-${q.id}`}
              />

              {scores[q.id] ? (
                <div className="p-3 rounded" style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-color)' }}>
                  <div className="fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-chat-left-text me-2"></i>AI Feedback
                  </div>
                  <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>{scores[q.id].feedback}</p>
                </div>
              ) : (
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => evaluateAnswer(q.id)}
                  disabled={!answers[q.id]?.trim() || evaluating === q.id}
                  id={`evaluate-${q.id}`}
                >
                  {evaluating === q.id ? (
                    <><span className="spinner-border spinner-border-sm me-1"></span>Evaluating...</>
                  ) : (
                    <><i className="bi bi-check-circle me-1"></i>Submit & Evaluate</>
                  )}
                </button>
              )}
            </div>
          ))}

          {questions.length === 0 && !generating && (
            <div className="glass-card">
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <div className="empty-state-title">Ready to practice?</div>
                <div className="empty-state-text">Select a topic and difficulty, then generate AI-powered interview questions to test your knowledge.</div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
