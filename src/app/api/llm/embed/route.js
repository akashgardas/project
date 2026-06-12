import { NextResponse } from 'next/server';

// Embedding generation API — uses Gemini embedding model
// Returns 768-dimensional vectors for pgvector storage

export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Mock embedding if no API key
    if (!apiKey || apiKey === 'your-gemini-api-key') {
      const mockEmbedding = Array.from({ length: 768 }, () => Math.random() * 2 - 1);
      return NextResponse.json({ embedding: mockEmbedding, dimensions: 768 });
    }

    // Real Gemini embedding
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`;

    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/text-embedding-004',
        content: { parts: [{ text }] },
      }),
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error?.message || 'Embedding API error');
    }

    const data = await res.json();
    const embedding = data.embedding?.values || [];

    return NextResponse.json({ embedding, dimensions: embedding.length });
  } catch (error) {
    console.error('Embedding error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate embedding' },
      { status: 500 }
    );
  }
}
