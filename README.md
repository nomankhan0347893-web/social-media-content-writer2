# Social Media Content Writer

Full-stack AI social media content writer built with a Next.js frontend and an Express/TypeScript backend.

## Structure

- `frontend/` - Next.js web application
- `backend/` - Express API with TypeScript and Prisma
- `docker-compose.yml` - Local PostgreSQL and Redis services
- `vercel.json` - Vercel Services configuration for deployment

## Local Setup

1. Start PostgreSQL and Redis:
   `docker-compose up -d`

2. Start the backend:
   `cd backend && npm install && npm run prisma:generate && npm run dev`

3. Start the frontend:
   `cd frontend && npm install && npm run dev`

## Deployment

Configured for Vercel Services via `vercel.json`, routing `/api/*` and `/health` to `backend/` and all other routes to `frontend/`. Set your database, Redis, JWT, and API environment variables in Vercel before deploying.
