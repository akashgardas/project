# 🧠 AI Learning Assistant Platform

A full-stack AI-powered learning platform built with Next.js 14, Bootstrap 5, and Google Gemini.

## Features

| Module | Description |
|---|---|
| 🔐 **Authentication** | User registration, login, JWT, role-based access (Admin/Student) |
| 💬 **AI Chat** | Intelligent conversations with chat history, search, and archival |
| 📄 **PDF Assistant** | Upload PDFs, ask questions with RAG-based contextual answers |
| 🎓 **AI Tutor** | Multi-document learning with cross-reference citations |
| 💻 **Code Playground** | Write and execute code (Python, JS, Java) with AI error explanation |
| 📋 **Interview Prep** | AI-generated questions, answer scoring, and PDF feedback reports |
| 🎙️ **Voice Mentor** | Talk to your AI mentor with speech-to-text and text-to-speech |
| 📊 **Analytics** | Track usage, trends, popular topics, and downloadable reports |
| 💳 **Subscription** | Free/Premium tiers with mock payments (Stripe-ready) |
| 🤖 **AI Models** | Multi-model gateway with Gemini, configurable settings |

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 19, Bootstrap 5
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Supabase) via Prisma ORM
- **Vector DB**: pgvector for RAG embeddings
- **LLM**: Google Gemini 2.0 Flash (pluggable for custom models)
- **Auth**: Custom JWT authentication
- **Payments**: Mock Stripe (production-ready structure)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (or Supabase account)

### Setup

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your values

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Start development server
npm run dev
```

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Secret for JWT signing |
| `GEMINI_API_KEY` | Google Gemini API key |
| `STRIPE_SECRET_KEY` | Stripe secret key (optional) |
| `UPLOAD_DIR` | File upload directory (default: ./uploads) |

## Architecture

The platform follows a modular architecture with:
- **10 task modules** each with dedicated pages, components, and API routes
- **Pluggable LLM gateway** for easy model swapping
- **Abstracted storage** for cloud migration
- **Database-agnostic** Prisma layer for easy provider switching

## License

ISC
