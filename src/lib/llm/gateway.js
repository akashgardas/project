// LLM Gateway — pluggable multi-model interface
// Primary: Google Gemini 2.0 Flash
// Designed for easy addition of custom models

const PROVIDERS = {
  gemini: {
    name: 'Gemini 2.0 Flash',
    id: 'gemini-2.0-flash',
    provider: 'google',
    description: 'Fast and efficient model by Google',
    icon: '✦',
    color: '#4285f4',
    maxTokens: 8192,
  },
  'gemini-pro': {
    name: 'Gemini 2.0 Flash (Thinking)',
    id: 'gemini-2.0-flash-thinking',
    provider: 'google',
    description: 'Enhanced reasoning capabilities',
    icon: '✦',
    color: '#34a853',
    maxTokens: 8192,
  },
  custom: {
    name: 'Custom Model',
    id: 'custom',
    provider: 'custom',
    description: 'Your custom fine-tuned model',
    icon: '⚡',
    color: '#f59e0b',
    maxTokens: 4096,
  },
};

export function getAvailableModels() {
  return Object.entries(PROVIDERS).map(([key, model]) => ({
    key,
    ...model,
  }));
}

export function getModelConfig(modelKey) {
  return PROVIDERS[modelKey] || PROVIDERS.gemini;
}

export async function generateResponse(prompt, options = {}) {
  const {
    model = 'gemini',
    systemPrompt = '',
    temperature = 0.7,
    maxTokens = 2048,
    stream = false,
  } = options;

  const config = getModelConfig(model);

  try {
    const res = await fetch('/api/llm/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        systemPrompt,
        model: config.id,
        provider: config.provider,
        temperature,
        maxTokens,
        stream,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'LLM request failed');
    }

    if (stream) {
      return res.body;
    }

    const data = await res.json();
    return data.response;
  } catch (error) {
    console.error('LLM Gateway Error:', error);
    throw error;
  }
}

export async function generateEmbedding(text) {
  const res = await fetch('/api/llm/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Embedding request failed');
  }

  const data = await res.json();
  return data.embedding;
}
