import { NextResponse } from 'next/server';

// Interview Question Generation API
// Uses Ollama to generate real AI-powered interview questions

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

export async function POST(request) {
  try {
    const { topic, difficulty, count = 5, model } = await request.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const ollamaModel = model || process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

    const systemPrompt = `You are an expert technical interviewer. Generate exactly ${count} interview questions for the topic "${topic}" at "${difficulty}" difficulty level.

Return ONLY a valid JSON array with no extra text. Each object must have:
- "question": the interview question text
- "type": one of "Technical", "Behavioral", "Coding", "System Design", "Problem Solving"

Example format:
[{"question": "Explain...", "type": "Technical"}, ...]`;

    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel,
        prompt: systemPrompt,
        stream: false,
        options: {
          temperature: 0.8,
          num_predict: 2048,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Ollama error: ${errText}`);
    }

    const data = await res.json();
    const responseText = data.response || '';

    // Try to parse JSON from the response
    let questions;
    try {
      // Extract JSON array from the response (handles cases where model wraps it in markdown)
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON array found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse LLM question output:', parseError);
      // Fallback: generate structured questions from the raw text
      questions = Array.from({ length: count }, (_, i) => ({
        question: `[${difficulty}] ${topic} question ${i + 1}: ${responseText.substring(i * 100, (i + 1) * 100).trim() || 'Explain the key concepts and provide examples.'}`,
        type: ['Technical', 'Behavioral', 'Coding', 'System Design', 'Problem Solving'][i % 5],
      }));
    }

    // Ensure each question has an id
    questions = questions.slice(0, count).map((q, i) => ({
      id: `q-${Date.now()}-${i}`,
      question: q.question,
      type: q.type || 'Technical',
      difficulty,
    }));

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Interview generate error:', error);
    return NextResponse.json({ error: error.message || 'Generation failed' }, { status: 500 });
  }
}
