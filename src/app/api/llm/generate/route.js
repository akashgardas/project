import { NextResponse } from 'next/server';

// LLM Generation API — connects to Ollama for local inference
// Supports llama3, mistral, and any model pulled into Ollama

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

export async function POST(request) {
  try {
    const { prompt, systemPrompt, model, temperature, maxTokens } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const ollamaModel = model || process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

    // Build the full prompt with system prompt if provided
    const fullPrompt = systemPrompt
      ? `${systemPrompt}\n\nUser: ${prompt}\nAssistant:`
      : prompt;

    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: temperature || 0.7,
          num_predict: maxTokens || 2048,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Ollama error (${res.status}): ${errText}`);
    }

    const data = await res.json();

    return NextResponse.json({
      response: data.response || 'No response generated',
      model: ollamaModel,
      tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0),
    });
  } catch (error) {
    console.error('LLM Generation error:', error);

    // Provide a helpful error if Ollama is not running
    if (error.cause?.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { error: 'Ollama is not running. Please start Ollama with: ollama serve' },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate response' },
      { status: 500 }
    );
  }
}
