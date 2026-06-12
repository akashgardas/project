import { NextResponse } from 'next/server';

// Chat API — manages conversations and messages
// In production, connects to Prisma for persistence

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
    const { action, conversationId, userId, content, title } = body;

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

      // Generate AI response (use LLM API in production)
      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        role: 'ASSISTANT',
        content: `I understand you're asking about: "${content.substring(0, 100)}"\n\nThis is a great question! Let me provide a comprehensive answer...`,
        conversationId,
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
