// LLM Gateway — pluggable multi-model interface
// Provider: Ollama (local) with llama3 and mistral
// Designed for easy addition of custom models

const PROVIDERS = {
  llama3: {
    name: 'Llama 3',
    id: 'llama3',
    provider: 'ollama',
    description: 'Meta\'s powerful open-source LLM',
    icon: '🦙',
    color: '#6366f1',
    maxTokens: 8192,
  },
  mistral: {
    name: 'Mistral',
    id: 'mistral',
    provider: 'ollama',
    description: 'Fast and efficient by Mistral AI',
    icon: '🌬️',
    color: '#f97316',
    maxTokens: 8192,
  },
};

const DEFAULT_MODEL = 'llama3';
const STORAGE_KEY = 'ai-learning-selected-model';

export function getAvailableModels() {
  return Object.entries(PROVIDERS).map(([key, model]) => ({
    key,
    ...model,
  }));
}

export function getModelConfig(modelKey) {
  return PROVIDERS[modelKey] || PROVIDERS[DEFAULT_MODEL];
}

export function getDefaultModel() {
  return DEFAULT_MODEL;
}

/**
 * Get the saved model selection from localStorage (client-side only).
 * Falls back to the default model if nothing is saved.
 */
export function getSavedModel() {
  if (typeof window === 'undefined') return DEFAULT_MODEL;
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_MODEL;
  } catch {
    return DEFAULT_MODEL;
  }
}

/**
 * Save the selected model to localStorage for persistence across pages.
 */
export function saveModelSelection(modelKey) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, modelKey);
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export async function generateResponse(prompt, options = {}) {
  const {
    model = getSavedModel(),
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
