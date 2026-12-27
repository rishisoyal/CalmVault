# CalmVault - Next.js Password Manager (PostgreSQL)

A clean, modular, dark-mode, mobile-responsive Password Manager built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma + PostgreSQL, and client-side AES-256-GCM encryption.

## Quick Start

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Configure `.env`:

   Add `DATABASE_URL` and set it to your PostgreSQL connection string and `JWT_SECRET` to a strong random string.

3. Push schema to PostgreSQL and generate Prisma client:

   ```bash
   pnpm exec prisma db push
   ```

4. Start the app:
   ```bash
   pnpm dev
   ```