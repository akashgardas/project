import { NextResponse } from 'next/server';

// Code Execution API — runs code in lightweight Docker containers
// In production: uses Dockerode for sandboxed execution

export async function POST(request) {
  try {
    const { code, language } = await request.json();

    if (!code || !language) {
      return NextResponse.json(
        { error: 'Code and language are required' },
        { status: 400 }
      );
    }

    const supportedLanguages = ['python', 'javascript', 'java'];
    if (!supportedLanguages.includes(language)) {
      return NextResponse.json(
        { error: `Unsupported language: ${language}. Supported: ${supportedLanguages.join(', ')}` },
        { status: 400 }
      );
    }

    // In production: use Dockerode to spin up a lightweight container
    // docker run --rm --memory=128m --cpus=0.5 --timeout=10s <image> <code>

    // Mock execution
    const startTime = Date.now();

    let output = '';
    let error = '';

    try {
      // Simple mock execution logic
      if (code.includes('print') || code.includes('console.log') || code.includes('System.out')) {
        output = 'Hello, World!\n\nProgram executed successfully.';
      } else if (code.includes('error') || code.includes('throw') || code.includes('raise')) {
        error = `Error in ${language}: Runtime error occurred\n  at line 3\n  Unhandled exception`;
      } else {
        output = 'Program executed successfully. No output generated.';
      }
    } catch (e) {
      error = e.message;
    }

    const executionMs = Date.now() - startTime + Math.floor(Math.random() * 100);

    return NextResponse.json({
      output,
      error,
      language,
      executionMs,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Code execution error:', error);
    return NextResponse.json({ error: 'Execution failed' }, { status: 500 });
  }
}
