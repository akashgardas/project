'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';

export default function ChatPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [conversations, setConversations] = useState([
    { id: '1', title: 'Machine Learning Basics', updatedAt: new Date().toISOString() },
    { id: '2', title: 'React Best Practices', updatedAt: new Date(Date.now() - 86400000).toISOString() },
  ]);
  const [activeConvo, setActiveConvo] = useState('1');
  const [messages, setMessages] = useState([
    { id: '1', role: 'assistant', content: 'Hello! I\'m your AI Learning Assistant. How can I help you today? 🧠' },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { id: Date.now().toString(), role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response (replace with actual LLM call)
    setTimeout(() => {
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateMockResponse(userMsg.content),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const newConversation = () => {
    const id = Date.now().toString();
    setConversations((prev) => [
      { id, title: 'New Conversation', updatedAt: new Date().toISOString() },
      ...prev,
    ]);
    setActiveConvo(id);
    setMessages([
      { id: '1', role: 'assistant', content: 'Hello! I\'m ready to help you learn. What would you like to explore today? ✨' },
    ]);
  };

  if (loading || !user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Header title="AI Chat" subtitle="Intelligent conversations" />
        <div className="chat-container">
          {/* Chat Sidebar */}
          <div className="chat-sidebar">
            <div className="chat-sidebar-header">
              <span className="fw-semibold" style={{ fontSize: '0.95rem' }}>Conversations</span>
              <button className="btn-icon" onClick={newConversation} id="new-chat-btn" aria-label="New conversation">
                <i className="bi bi-plus-lg"></i>
              </button>
            </div>
            <div style={{ padding: '8px 8px 0' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="chat-search"
                style={{ fontSize: '0.85rem', padding: '8px 12px' }}
              />
            </div>
            <div className="chat-list">
              {conversations
                .filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((convo) => (
                  <div
                    key={convo.id}
                    className={`chat-list-item ${activeConvo === convo.id ? 'active' : ''}`}
                    onClick={() => setActiveConvo(convo.id)}
                  >
                    <div className="chat-list-item-title">
                      <i className="bi bi-chat-dots me-2" style={{ fontSize: '0.8rem' }}></i>
                      {convo.title}
                    </div>
                    <div className="chat-list-item-date">
                      {new Date(convo.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Chat Main */}
          <div className="chat-main">
            <div className="chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}
                >
                  {msg.content}
                </div>
              ))}
              {isTyping && (
                <div className="chat-bubble chat-bubble-assistant">
                  <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-container">
              <div className="chat-input-wrapper">
                <textarea
                  ref={textareaRef}
                  className="form-control chat-input"
                  placeholder="Type your message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  id="chat-input"
                />
                <button
                  className="btn btn-primary"
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  id="chat-send-btn"
                  style={{ height: 44, width: 44, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <i className="bi bi-send-fill"></i>
                </button>
              </div>
              <div className="text-center mt-2" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Powered by Gemini 2.0 Flash · Press Enter to send, Shift+Enter for new line
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function generateMockResponse(question) {
  const responses = [
    `Great question! Let me break this down for you.\n\n**Key Points:**\n1. This is an important concept in computer science\n2. Understanding the fundamentals helps build stronger applications\n3. Practice is essential for mastery\n\nWould you like me to go deeper into any of these areas?`,
    `That's an excellent topic to explore! Here's what I can tell you:\n\n🔹 The core concept revolves around efficient problem-solving\n🔹 There are multiple approaches, each with trade-offs\n🔹 Real-world applications are everywhere\n\nShall I provide code examples or further explanations?`,
    `I'd be happy to help with that! Here's a comprehensive overview:\n\n**Theory:** The underlying principles are well-established and widely used.\n\n**Practice:** Implementing this requires understanding of data structures and algorithms.\n\n**Resources:** I recommend starting with the fundamentals and building up.\n\nWhat specific aspect would you like to dive into?`,
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}
