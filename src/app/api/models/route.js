import { NextResponse } from 'next/server';

// Models API — lists and configures available AI models
// Connects to the LLM gateway

export async function GET() {
  const models = [
    {
      key: 'gemini',
      name: 'Gemini 2.0 Flash',
      id: 'gemini-2.0-flash',
      provider: 'google',
      description: 'Fast and efficient model by Google',
      icon: '✦',
      color: '#4285f4',
      maxTokens: 8192,
      status: 'available',
    },
    {
      key: 'gemini-pro',
      name: 'Gemini 2.0 Flash (Thinking)',
      id: 'gemini-2.0-flash-thinking',
      provider: 'google',
      description: 'Enhanced reasoning capabilities',
      icon: '✦',
      color: '#34a853',
      maxTokens: 8192,
      status: 'available',
    },
    {
      key: 'custom',
      name: 'Custom Model',
      id: 'custom',
      provider: 'custom',
      description: 'Your custom fine-tuned model',
      icon: '⚡',
      color: '#f59e0b',
      maxTokens: 4096,
      status: 'configure',
    },
  ];

  return NextResponse.json({ models });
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
