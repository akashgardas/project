import { NextResponse } from 'next/server';

// LLM Generation API — connects to Gemini or other providers
// Primary: Google Gemini 2.0 Flash
// Designed for easy provider swapping

export async function POST(request) {
  try {
    const { prompt, systemPrompt, model, provider, temperature, maxTokens } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // If no API key, return mock response
    if (!apiKey || apiKey === 'your-gemini-api-key') {
      return NextResponse.json({
        response: generateMockResponse(prompt),
        model: model || 'gemini-2.0-flash',
        tokens: Math.floor(Math.random() * 500) + 100,
      });
    }

    // Real Gemini API call
    if (provider === 'google' || !provider) {
      const geminiModel = model || 'gemini-2.0-flash';
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`;

      const body = {
        contents: [
          ...(systemPrompt ? [{ role: 'user', parts: [{ text: systemPrompt }] }] : []),
          { role: 'user', parts: [{ text: prompt }] },
        ],
        generationConfig: {
          temperature: temperature || 0.7,
          maxOutputTokens: maxTokens || 2048,
        },
      };

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error?.message || 'Gemini API error');
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated';

      return NextResponse.json({
        response: text,
        model: geminiModel,
        tokens: data.usageMetadata?.totalTokenCount || 0,
      });
    }

    // Custom model provider (extensible)
    if (provider === 'custom') {
      // Add your custom model API integration here
      return NextResponse.json({
        response: 'Custom model integration placeholder. Configure your model endpoint in the environment variables.',
        model: 'custom',
        tokens: 0,
      });
    }

    return NextResponse.json({ error: 'Unknown provider' }, { status: 400 });
  } catch (error) {
    console.error('LLM Generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate response' },
      { status: 500 }
    );
  }
}

function generateMockResponse(prompt) {
  return `I'd be happy to help with: "${prompt.substring(0, 50)}..."\n\nThis is a mock response because no API key is configured. To get real AI responses:\n\n1. Get a Gemini API key from Google AI Studio\n2. Set GEMINI_API_KEY in your .env.local file\n3. Restart the development server\n\nThe platform supports multiple models and is designed for easy integration of custom models.`;
}
