import { NextResponse } from 'next/server';

// Subscription Plans API
// Returns available plans and handles subscription management
// Mocked for now — designed for easy Stripe integration

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    currency: 'usd',
    interval: null,
    features: [
      '5 AI conversations/day',
      '2 PDF uploads',
      'Basic code playground',
      '3 interview sessions/week',
      'Community support',
    ],
    limits: {
      conversationsPerDay: 5,
      pdfUploads: 2,
      interviewsPerWeek: 3,
      voiceMentor: false,
      analytics: false,
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 1900, // in cents
    currency: 'usd',
    interval: 'month',
    // stripePriceId: 'price_xxx', // Set this when integrating real Stripe
    features: [
      'Unlimited AI conversations',
      'Unlimited PDF uploads',
      'Advanced code playground',
      'Unlimited interview prep',
      'Voice coding mentor',
      'Full analytics dashboard',
      'All AI models',
      'Priority support',
    ],
    limits: {
      conversationsPerDay: -1, // unlimited
      pdfUploads: -1,
      interviewsPerWeek: -1,
      voiceMentor: true,
      analytics: true,
    },
  },
];

export async function GET() {
  return NextResponse.json({ plans: PLANS });
}

export async function POST(request) {
  try {
    const { planId, userId } = await request.json();

    if (!planId || !userId) {
      return NextResponse.json({ error: 'planId and userId required' }, { status: 400 });
    }

    const plan = PLANS.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // In production: create Stripe checkout session
    // const session = await stripe.checkout.sessions.create({
    //   line_items: [{ price: plan.stripePriceId, quantity: 1 }],
    //   mode: 'subscription',
    //   success_url: `${process.env.NEXTAUTH_URL}/subscription?success=true`,
    //   cancel_url: `${process.env.NEXTAUTH_URL}/subscription?canceled=true`,
    // });

    // Mock checkout
    const subscription = {
      id: `sub-${Date.now()}`,
      plan: planId,
      status: 'ACTIVE',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      userId,
      checkoutUrl: '/subscription?success=true', // Mock URL
    };

    return NextResponse.json({ subscription });
  } catch (error) {
    console.error('Subscription error:', error);
    return NextResponse.json({ error: 'Subscription failed' }, { status: 500 });
  }
}
