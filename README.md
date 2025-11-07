# Rule One — Time App (Branded Starter)
Beginner-friendly: Supabase (Auth + DB + RLS), React/Vite, Rule One branding, Finance exports.

## Setup
1) Supabase:
   - Create project
   - SQL Editor: run docs/schema.sql then docs/rls_policies.sql
   - Auth → Email: enable Magic Link
2) Local:
   cp .env.example .env
   # paste VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
   npm install
   npm run dev
3) Deploy (Vercel):
   - Import repo, set env vars, build with Vite, share URL
