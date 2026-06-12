import { NextResponse } from 'next/server';

// In-memory store for dev (replace with Prisma + Supabase in production)
// Shared with login route in production via database
const registeredUsers = [];

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const exists = registeredUsers.find((u) => u.email === email);
    if (exists) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create user (in production, hash password with bcrypt)
    const user = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: 'STUDENT',
      plan: 'FREE',
      createdAt: new Date().toISOString(),
    };

    registeredUsers.push({ ...user, passwordHash: password }); // Store hash in production

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
