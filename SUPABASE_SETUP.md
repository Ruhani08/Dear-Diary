# Dear Diary 3.0 — Supabase Setup Guide

Dear Diary uses **Supabase Authentication**, **PostgreSQL with Row Level Security (RLS)**, and **Supabase Storage** to keep each user's journal entries, voice recordings, photos, memories, habits, goals, letters, and scrapbooks private to their own account.

## 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)
   > ⚠️ Never use the `service_role` secret key in frontend code or `.env` variables prefixed with `VITE_`.

## 2. Configure Environment Variables
Create a `.env` file in the project root (copy `.env.example`):
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

## 3. Run the Database & Storage Schema
1. Open the **SQL Editor** in your Supabase dashboard.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates:
   - `public.profiles` (display name, avatar URL, favorite color, onboarding status, theme/journal preferences) with RLS.
   - `public.diary_records` (user-scoped records across all diary collections) with RLS enforcing `auth.uid() = user_id`.
   - `public.delete_own_account()` RPC so logged-in users can permanently delete their own account safely.
   - Private `diary-media` Storage bucket with user-folder RLS (`${auth.uid()}/...`).

## 4. Configure Authentication Providers & Redirect URLs
1. Go to **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:5173` (or your deployed URL)
   - **Redirect URLs**: Add `http://localhost:5173/**` (required for email verification, password reset links, and Google OAuth).
2. Go to **Authentication → Providers**:
   - **Email** is enabled by default (enable *Confirm email* for email verification).
   - *(Optional)* Enable **Google** by pasting your Google Cloud OAuth Client ID & Secret and adding the Supabase callback URL shown in the Google provider card.

## 5. Run the App
```bash
npm run dev
```
If `.env` is not configured yet, the app detects that cleanly and allows you to inspect setup instructions or continue in **Offline Local Mode** (IndexedDB) without creating fake user accounts.

