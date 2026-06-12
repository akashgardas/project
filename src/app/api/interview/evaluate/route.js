import { NextResponse } from 'next/server';

// Answer Evaluation API
// Uses LLM to evaluate interview answers and provide feedback

export async function POST(request) {
  try {
    const { questionId, question, answer } = await request.json();

    if (!answer) {
      return NextResponse.json({ error: 'Answer is required' }, { status: 400 });
    }

    // In production: use LLM for evaluation
    const score = Math.floor(Math.random() * 30) + 70;

    return NextResponse.json({
      questionId,
      score,
      feedback: score >= 85
        ? 'Excellent answer! You demonstrated strong understanding with clear examples.'
        : score >= 70
        ? 'Good answer. Consider adding more specific examples and edge cases.'
        : 'Needs improvement. Focus on the core concepts and provide concrete examples.',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Evaluate error:', error);
    return NextResponse.json({ error: 'Evaluation failed' }, { status: 500 });
  }
}
