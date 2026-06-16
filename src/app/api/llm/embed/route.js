import { NextResponse } from 'next/server';

// Embedding generation API — uses Ollama for local embeddings
// Returns embedding vectors for vector storage / similarity search

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const model = process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

    const res = await fetch(`${OLLAMA_BASE_URL}/api/embed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        input: text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Ollama embedding error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const embedding = data.embeddings?.[0] || [];

    return NextResponse.json({ embedding, dimensions: embedding.length });
  } catch (error) {
    console.error('Embedding error:', error);

    if (error.cause?.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { error: 'Ollama is not running. Please start Ollama with: ollama serve' },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate embedding' },
      { status: 500 }
    );
  }
}
