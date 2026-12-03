# Currículo ATS

Aplicação web local (single-user) para otimização de currículos para sistemas ATS (Applicant Tracking Systems).

## Stack

- Next.js (App Router) + React + TypeScript
- TailwindCSS + Shadcn/UI
- Drizzle ORM + better-sqlite3 + SQLite
- DeepSeek API
- docx (geração de currículo)
- Zod

## Setup local

```bash
npm install
cp .env.example .env.local   # preencha DEEPSEEK_API_KEY
npm run db:generate
npm run db:migrate
npm run dev                  # http://localhost:3000
```
