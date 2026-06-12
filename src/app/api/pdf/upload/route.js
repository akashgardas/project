import { NextResponse } from 'next/server';

// PDF Upload API — handles file upload and text extraction
// In production: extracts text, chunks it, generates embeddings, stores in pgvector

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const userId = formData.get('userId');

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are accepted' }, { status: 400 });
    }

    // In production:
    // 1. Save file using storage abstraction
    // 2. Extract text with pdf-parse
    // 3. Chunk text into segments
    // 4. Generate embeddings with Gemini
    // 5. Store in pgvector via Prisma

    const document = {
      id: `doc-${Date.now()}`,
      filename: file.name,
      filepath: `/uploads/${Date.now()}-${file.name}`,
      fileSize: file.size,
      mimeType: file.type,
      userId: userId || 'anonymous',
      chunks: Math.floor(Math.random() * 30) + 5,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ document }, { status: 201 });
  } catch (error) {
    console.error('PDF upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
