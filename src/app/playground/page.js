'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

const LANGUAGES = [
  { id: 'python', name: 'Python', icon: '🐍', template: '# Write your Python code here\n\ndef hello():\n    print("Hello, World!")\n\nhello()' },
  { id: 'javascript', name: 'JavaScript', icon: '⚡', template: '// Write your JavaScript code here\n\nfunction hello() {\n  console.log("Hello, World!");\n}\n\nhello();' },
  { id: 'java', name: 'Java', icon: '☕', template: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}' },
];

export default function PlaygroundPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].template);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [explanation, setExplanation] = useState('');
  const [running, setRunning] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [activeTab, setActiveTab] = useState('output');

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const handleRun = () => {
    setRunning(true);
    setOutput('');
    setError('');
    setExplanation('');
    setActiveTab('output');

    setTimeout(() => {
      // Mock execution
      if (code.includes('error') || code.includes('throw')) {
        setError(`Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    raise ValueError("Example error")\nValueError: Example error`);
      } else {
        setOutput('Hello, World!\n\nProgram executed successfully.\nExecution time: 0.023s');
      }
      setRunning(false);
    }, 1500);
  };

  const handleExplain = () => {
    if (!error) return;
    setExplaining(true);
    setActiveTab('explain');

    setTimeout(() => {
      setExplanation(`## 🔍 Error Analysis\n\n**Error Type:** ValueError\n\n**What happened:**\nThe code raised a ValueError on line 3. This error occurs when a function receives an argument of the right type but inappropriate value.\n\n**How to fix:**\n1. Check the input values before processing\n2. Add try/except blocks for error handling\n3. Validate data types and ranges\n\n**Suggested fix:**\n\`\`\`python\ntry:\n    # your code here\nexcept ValueError as e:\n    print(f"Caught error: {e}")\n\`\`\``);
      setExplaining(false);
    }, 2000);
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    setCode(lang.template);
    setOutput('');
    setError('');
    setExplanation('');
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="Code Playground" subtitle="Write, run, and learn from code" />
        <div className="code-editor-container">
          {/* Editor Panel */}
          <div className="code-editor-panel">
            <div className="editor-toolbar">
              <div className="d-flex align-items-center gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    className={`btn btn-sm ${language.id === lang.id ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => changeLanguage(lang)}
                    id={`lang-${lang.id}`}
                  >
                    <span className="me-1">{lang.icon}</span> {lang.name}
                  </button>
                ))}
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: 'none' }}
                  onClick={handleRun}
                  disabled={running}
                  id="run-code-btn"
                >
                  {running ? (
                    <><span className="spinner-border spinner-border-sm me-1"></span>Running...</>
                  ) : (
                    <><i className="bi bi-play-fill me-1"></i>Run</>
                  )}
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => { setCode(''); setOutput(''); setError(''); }} id="clear-code-btn">
                  <i className="bi bi-trash me-1"></i>Clear
                </button>
              </div>
            </div>
            <div className="editor-area">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                id="code-editor"
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#1e1e2e',
                  color: '#cdd6f4',
                  border: 'none',
                  padding: 16,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.9rem',
                  lineHeight: 1.7,
                  resize: 'none',
                  outline: 'none',
                  tabSize: 2,
                }}
              />
            </div>
          </div>

          {/* Output Panel */}
          <div className="code-output-panel">
            <div className="editor-toolbar">
              <div className="d-flex gap-1">
                <button
                  className={`btn btn-sm ${activeTab === 'output' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setActiveTab('output')}
                >
                  <i className="bi bi-terminal me-1"></i>Output
                </button>
                <button
                  className={`btn btn-sm ${activeTab === 'explain' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setActiveTab('explain')}
                >
                  <i className="bi bi-lightbulb me-1"></i>AI Explain
                </button>
              </div>
              {error && (
                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', border: 'none' }}
                  onClick={handleExplain}
                  disabled={explaining}
                  id="explain-error-btn"
                >
                  {explaining ? <span className="spinner-border spinner-border-sm"></span> : <><i className="bi bi-magic me-1"></i>Explain Error</>}
                </button>
              )}
            </div>
            <div className="output-area">
              {activeTab === 'output' ? (
                <>
                  {running && <div className="text-muted">⏳ Executing code...</div>}
                  {output && <div className="output-success">{output}</div>}
                  {error && <div className="output-error">{error}</div>}
                  {!running && !output && !error && (
                    <div className="text-muted">Click "Run" to execute your code</div>
                  )}
                </>
              ) : (
                <>
                  {explaining && <div className="text-muted">🤖 AI is analyzing the error...</div>}
                  {explanation && (
                    <div style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                      {explanation}
                    </div>
                  )}
                  {!explaining && !explanation && (
                    <div className="text-muted">Run code with errors, then click "Explain Error" to get AI help</div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
