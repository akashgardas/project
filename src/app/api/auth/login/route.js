import { NextResponse } from 'next/server';

// In-memory store for dev (replace with Prisma + Supabase in production)
const users = [
  {
    id: 'demo-user',
    email: 'demo@aiassistant.com',
    passwordHash: '$2b$10$demo', // bcrypt hash of 'demo123'
    name: 'Demo User',
    role: 'STUDENT',
    plan: 'PREMIUM',
  },
];

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user (in production, use Prisma)
    const user = users.find((u) => u.email === email);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // In production, use bcrypt.compare(password, user.passwordHash)
    // For demo, accept any password for the demo user
    if (user.email === 'demo@aiassistant.com' && password !== 'demo123') {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Return user without password
    const { passwordHash, ...safeUser } = user;
    return NextResponse.json({ user: safeUser });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
