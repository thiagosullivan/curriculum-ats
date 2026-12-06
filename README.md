# Currículo ATS

Aplicação web local (single-user) para otimização de currículos para sistemas ATS (Applicant Tracking Systems).

## Stack

- Next.js 16 (App Router) + React + TypeScript
- TailwindCSS v4 + Shadcn/UI (preset Nova, Base UI)
- Drizzle ORM + better-sqlite3 + SQLite
- DeepSeek API
- docx (geração de currículo)
- Zod

## Setup local

```powershell
git clone <repo-url>
cd curriculo-ats
npm install
cp .env.example .env.local   # preencha DEEPSEEK_API_KEY
npm run db:generate
npm run db:migrate
npm run dev                  # http://localhost:3000
```
