import { NextResponse } from 'next/server';

// Answer Evaluation API
// Uses Ollama to evaluate interview answers and provide real feedback

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

export async function POST(request) {
  try {
    const { questionId, question, answer, model } = await request.json();

    if (!answer) {
      return NextResponse.json({ error: 'Answer is required' }, { status: 400 });
    }

    const ollamaModel = model || process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

    const systemPrompt = `You are an expert interview evaluator. Evaluate the following interview answer.

Question: ${question || 'N/A'}
Answer: ${answer}

Return ONLY a valid JSON object with no extra text:
{
  "score": <number 0-100>,
  "feedback": "<detailed feedback string>"
}

Be fair but rigorous. Consider:
- Accuracy of the answer
- Depth of explanation
- Use of examples
- Communication clarity`;

    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel,
        prompt: systemPrompt,
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 512,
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
    let score = 70;
    let feedback = 'Evaluation completed.';

    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        score = Math.min(100, Math.max(0, parseInt(parsed.score) || 70));
        feedback = parsed.feedback || feedback;
      } else {
        // If no JSON, use the raw text as feedback and estimate a score
        feedback = responseText.trim();
        score = 75;
      }
    } catch (parseError) {
      console.error('Failed to parse evaluation JSON:', parseError);
      feedback = responseText.trim() || 'The answer was evaluated. Please review the score.';
    }

    return NextResponse.json({
      questionId,
      score,
      feedback,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Evaluate error:', error);
    return NextResponse.json({ error: error.message || 'Evaluation failed' }, { status: 500 });
  }
}
