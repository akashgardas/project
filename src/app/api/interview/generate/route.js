import { NextResponse } from 'next/server';

// Interview Question Generation API
// Generates AI-powered interview questions based on topic and difficulty

export async function POST(request) {
  try {
    const { topic, difficulty, count = 5 } = await request.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    // In production: use LLM to generate questions
    const questions = Array.from({ length: count }, (_, i) => ({
      id: `q-${Date.now()}-${i}`,
      question: `[${difficulty}] ${topic} question ${i + 1}: Explain the key concepts and provide examples.`,
      type: ['Technical', 'Behavioral', 'Coding', 'System Design', 'Problem Solving'][i % 5],
      difficulty,
    }));

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Interview generate error:', error);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
