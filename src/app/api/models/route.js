import { NextResponse } from 'next/server';

// Models API — lists available Ollama models with live status check
// Pings Ollama to verify which models are actually pulled and ready

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

// Model metadata (enriches the raw Ollama model list with display info)
const MODEL_META = {
  llama3: {
    name: 'Llama 3',
    description: 'Meta\'s powerful open-source LLM',
    icon: '🦙',
    color: '#6366f1',
    maxTokens: 8192,
  },
  mistral: {
    name: 'Mistral',
    description: 'Fast and efficient by Mistral AI',
    icon: '🌬️',
    color: '#f97316',
    maxTokens: 8192,
  },
};

export async function GET() {
  try {
    // Fetch live model list from Ollama
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`);

    if (!res.ok) {
      throw new Error('Failed to connect to Ollama');
    }

    const data = await res.json();
    const pulledModels = (data.models || []).map((m) => m.name.split(':')[0]);

    // Build model list with live status
    const models = Object.entries(MODEL_META).map(([key, meta]) => ({
      key,
      id: key,
      provider: 'ollama',
      ...meta,
      status: pulledModels.includes(key) ? 'available' : 'unavailable',
    }));

    // Also add any extra Ollama models not in our metadata
    for (const modelName of pulledModels) {
      if (!MODEL_META[modelName]) {
        models.push({
          key: modelName,
          id: modelName,
          provider: 'ollama',
          name: modelName.charAt(0).toUpperCase() + modelName.slice(1),
          description: `Ollama model: ${modelName}`,
          icon: '🤖',
          color: '#8b5cf6',
          maxTokens: 4096,
          status: 'available',
        });
      }
    }

    return NextResponse.json({ models, ollamaConnected: true });
  } catch (error) {
    console.error('Models API error:', error);

    // Return models with offline status if Ollama is unreachable
    const models = Object.entries(MODEL_META).map(([key, meta]) => ({
      key,
      id: key,
      provider: 'ollama',
      ...meta,
      status: 'offline',
    }));

    return NextResponse.json({ models, ollamaConnected: false });
  }
}

export async function POST(request) {
  try {
    const { modelKey, settings } = await request.json();

    // Save model settings per user (in production, store in DB)
    return NextResponse.json({
      success: true,
      message: `Settings updated for ${modelKey}`,
      settings,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
