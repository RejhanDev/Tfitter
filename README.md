# Tfitter Project

A Next.js + Prisma social app with authentication, tweets, likes, and profiles.

## Tech Stack

- Next.js 14
- TypeScript
- Prisma
- PostgreSQL
- NextAuth

## Prerequisites

- Node.js 20+
- npm
- PostgreSQL running locally (or remotely)

## Setup

1. Install dependencies:

   npm install

2. Create your environment file:

   cp .env.example .env

   If you do not have `.env.example`, create `.env` manually and set at least:

   DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/DB_NAME
   NEXTAUTH_SECRET=replace-with-a-random-secret
   NEXTAUTH_URL=http://localhost:3000

3. Run Prisma migrations:

   npx prisma migrate dev

4. Start the app:

   npm run dev

5. Open:

   http://localhost:3000

## Useful Commands

- npm run dev
- npm run build
- npm run start
- npm run lint
- npx prisma studio

## Project Structure

- app/: Next.js app router pages and API routes
- lib/: auth, prisma client, rate limit, validations
- prisma/: Prisma schema and migrations
- types/: shared TypeScript declarations

## Notes

This repository no longer includes GitHub deployment configuration.
