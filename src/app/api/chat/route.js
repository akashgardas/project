import { NextResponse } from 'next/server';

// Chat API — manages conversations and messages
// Uses Ollama for AI responses

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

const conversations = new Map();
const messages = new Map();

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const conversationId = searchParams.get('conversationId');
  const search = searchParams.get('search');

  // Get messages for a conversation
  if (conversationId) {
    const convoMessages = messages.get(conversationId) || [];
    return NextResponse.json({ messages: convoMessages });
  }

  // List conversations for a user
  let userConvos = Array.from(conversations.values())
    .filter((c) => c.userId === userId);

  // Search
  if (search) {
    userConvos = userConvos.filter(
      (c) => c.title?.toLowerCase().includes(search.toLowerCase())
    );
  }

  return NextResponse.json({ conversations: userConvos });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, conversationId, userId, content, title, model } = body;

    // Create new conversation
    if (action === 'create') {
      const id = `conv-${Date.now()}`;
      const convo = {
        id,
        title: title || 'New Conversation',
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      conversations.set(id, convo);
      messages.set(id, []);
      return NextResponse.json({ conversation: convo }, { status: 201 });
    }

    // Send message
    if (action === 'message') {
      if (!conversationId || !content) {
        return NextResponse.json({ error: 'conversationId and content required' }, { status: 400 });
      }

      const convoMsgs = messages.get(conversationId) || [];

      // Add user message
      const userMsg = {
        id: `msg-${Date.now()}`,
        role: 'USER',
        content,
        conversationId,
        createdAt: new Date().toISOString(),
      };
      convoMsgs.push(userMsg);

      // Generate AI response via Ollama
      let aiContent = 'Sorry, I was unable to generate a response. Please try again.';
      const ollamaModel = model || process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

      try {
        const systemPrompt = 'You are a helpful AI Learning Assistant. Provide clear, educational, and well-structured responses. Use markdown formatting where appropriate.';

        const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ollamaModel,
            prompt: `${systemPrompt}\n\nUser: ${content}\nAssistant:`,
            stream: false,
            options: {
              temperature: 0.7,
              num_predict: 2048,
            },
          }),
        });

        if (res.ok) {
          const data = await res.json();
          aiContent = data.response || aiContent;
        }
      } catch (llmError) {
        console.error('Ollama call failed in chat:', llmError);
        aiContent = 'Ollama is not available right now. Please make sure Ollama is running (`ollama serve`) and try again.';
      }

      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        role: 'ASSISTANT',
        content: aiContent,
        conversationId,
        model: ollamaModel,
        createdAt: new Date().toISOString(),
      };
      convoMsgs.push(aiMsg);

      messages.set(conversationId, convoMsgs);

      // Update conversation timestamp
      const convo = conversations.get(conversationId);
      if (convo) {
        convo.updatedAt = new Date().toISOString();
        if (!convo.title || convo.title === 'New Conversation') {
          convo.title = content.substring(0, 50);
        }
      }

      return NextResponse.json({ userMessage: userMsg, aiMessage: aiMsg });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get('conversationId');

  if (!conversationId) {
    return NextResponse.json({ error: 'conversationId required' }, { status: 400 });
  }

  conversations.delete(conversationId);
  messages.delete(conversationId);

  return NextResponse.json({ success: true });
}
