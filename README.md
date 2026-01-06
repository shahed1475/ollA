# PromptOS Video

AI-Powered Video Editing with Natural Language Commands

## Phase 0 Status: ✅ COMPLETE

### What We've Built

Phase 0 establishes the foundation for PromptOS Video - a complete design system, project structure, and development environment.

#### ✅ Completed Tasks

**Development Environment:**
- ✅ Node.js v24.11.1 (exceeds required v20 LTS)
- ✅ Python 3.14.0 (exceeds required v3.11)
- ✅ FFmpeg v8.0.1 (full build with all codecs)
- ⚠️ PostgreSQL - Pending installation (required for database)
- ⚠️ Redis - Pending installation (required for job queue)

**Project Setup:**
- ✅ Next.js 15 with App Router
- ✅ TypeScript configuration
- ✅ Tailwind CSS 4.0
- ✅ Core dependencies installed (Prisma, Zustand, Framer Motion, etc.)
- ✅ Project folder structure created
- ✅ Environment variables configured

**Database & Schema:**
- ✅ Prisma initialized
- ✅ Database schema designed (User, Project, Video models)
- ⚠️ Migration pending (requires PostgreSQL)

**Design System:**
- ✅ Custom color palette (Deep Space, Void Grey, Cyber Violet, Neon Cyan)
- ✅ Design tokens and CSS variables
- ✅ Glassmorphic UI components
- ✅ Button component (3 variants)
- ✅ Card component (with hover effects)
- ✅ Input component (text & search)
- ✅ Modal component (animated)
- ✅ PromptBar component (hero command input)

**Pages:**
- ✅ Dashboard/Home page with full layout
- ✅ Demo page showcasing all UI components

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Copy `.env.example` to `.env` and fill in your API keys:
```bash
cp .env.example .env
```

### 3. Install PostgreSQL & Redis

**Option A: Docker (Recommended for Windows)**
```bash
# PostgreSQL
docker run --name olla-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15

# Redis
docker run --name olla-redis -p 6379:6379 -d redis:7
```

**Option B: Direct Installation**
- PostgreSQL: Download from https://www.postgresql.org/download/windows/
- Redis: Download from https://github.com/microsoftarchive/redis/releases

### 4. Run Database Migration
```bash
npx prisma migrate dev --name init
```

### 5. Start Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

### 6. View Component Demo
Visit [http://localhost:3000/demo](http://localhost:3000/demo) to see all UI components in action.

## Project Structure

```
olla/
├── src/
│   ├── app/
│   │   ├── api/          # API routes (to be built in Phase 1)
│   │   ├── demo/         # Component demo page
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Dashboard home page
│   ├── components/
│   │   └── ui/           # Reusable UI components
│   ├── lib/              # Utilities and configs
│   ├── services/         # Business logic (Phase 1+)
│   └── styles/
│       └── globals.css   # Global styles & design tokens
├── prisma/
│   └── schema.prisma     # Database schema
├── .env                  # Environment variables (not in git)
├── .env.example          # Environment template
└── package.json
```

## Tech Stack

**Frontend:**
- Next.js 15 (App Router)
- React 19
- TypeScript 5.7
- Tailwind CSS 4.0
- Framer Motion (animations)
- Lucide React (icons)

**Backend:**
- Next.js API Routes
- Prisma ORM
- PostgreSQL 15

**AI Services:**
- Anthropic Claude (prompt interpretation)
- OpenAI GPT-4 (fallback)
- ElevenLabs (voice)
- Kling AI (video generation)
- DALL-E (images)
- Suno (music)

**Storage:**
- Cloudflare R2 (video files)

**Video Processing:**
- FFmpeg

## Design System

### Color Palette
- **Deep Space** `#0A0A0F` - Main background
- **Void Grey** `#1A1A24` - Secondary background
- **Cyber Violet** `#7C3AED` - Primary accent
- **Neon Cyan** `#06B6D4` - Secondary accent

### Components
All components are exported from `@/components/ui`:
```typescript
import { Button, Card, Input, Modal, PromptBar } from '@/components/ui';
```

## Next Steps: Phase 1

**Month 1: Authentication & Video Upload**
- Week 3: NextAuth.js authentication system
- Week 4: Cloudflare R2 upload integration
- Week 5: FFmpeg video processing pipeline

**Month 2: Prompt Engine & Captions**
- Week 6-7: Claude prompt interpretation engine
- Week 8: Auto-captioning with AI

## Development Commands

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build for production
npm run start        # Start production server

# Database
npx prisma studio    # Open Prisma Studio
npx prisma migrate dev  # Run migrations
npx prisma generate  # Generate Prisma Client

# Linting
npm run lint         # Run ESLint
```

## Environment Variables

Required for full functionality:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/olla_db"

# AI APIs
CLAUDE_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
KLING_API_KEY=...

# Storage
R2_ENDPOINT=https://...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=olla-videos

# Auth
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000
```

## Contributing

This is a personal project following the 18-month roadmap. Phase 0 is complete!

## License

Private project - All rights reserved.

---

**Built with AI Assistance** | Phase 0 Completed: 2026-01-06
