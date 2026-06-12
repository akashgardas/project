import { NextResponse } from 'next/server';

// Analytics API — aggregates usage data
// In production: queries analytics_events table via Prisma

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get('range') || '7d';

  // Mock analytics data
  const analytics = {
    totalUsers: 1247,
    activeUsers: 342,
    totalQuestions: 8432,
    avgResponseTime: 1.2,
    trends: {
      users: 18,
      active: 24,
      questions: 32,
      responseTime: -15,
    },
    popularTopics: [
      { topic: 'Data Structures', count: 1250, trend: 15 },
      { topic: 'Machine Learning', count: 980, trend: 28 },
      { topic: 'System Design', count: 756, trend: 8 },
      { topic: 'Algorithms', count: 642, trend: 12 },
      { topic: 'Web Development', count: 534, trend: 5 },
    ],
    dailyActivity: Array.from({ length: 14 }, (_, i) => ({
      date: new Date(Date.now() - (13 - i) * 86400000).toISOString().split('T')[0],
      value: Math.floor(Math.random() * 100) + 20,
    })),
    range,
  };

  return NextResponse.json(analytics);
}
