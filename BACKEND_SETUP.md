# Backend Setup Guide - Supabase Integration

## Overview
This project uses Supabase (PostgreSQL) for production and MockStorage for local development. The setup is fully automated.

## Quick Start

### 1. Get Supabase Credentials
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Create a new project or open existing one
3. Navigate to **Settings → Database → Connection Strings**
4. Copy the **"Connecting with Pooler"** URI (recommended for serverless)
   - It looks like: `postgresql://postgres:[PASSWORD]@[HOST]:6543/postgres`

### 2. Create .env.local File
Create a file named `.env.local` in the project root:

```bash
# Paste your Supabase connection string here
DATABASE_URL=postgresql://postgres:[YOUR_PASSWORD]@[YOUR_HOST]:6543/postgres

NODE_ENV=development
PORT=5000
HOST=localhost
```

**⚠️ IMPORTANT: Never commit .env.local to git. It's in .gitignore**

### 3. Run Migrations
Once DATABASE_URL is set:

```bash
# Push schema to Supabase (creates tables)
npm run db:push

# Or manually run migrations
npm run db:migrate

# View database in Drizzle Studio
npm run db:studio
```

> The server no longer creates tables automatically. It simply verifies that `DATABASE_URL` is reachable (you'll see a `SELECT 1` test in the logs) and uses MockStorage when the host cannot be resolved. Run the migration commands before starting the server so the schema already exists.

### 4. Verify Connection
The app will automatically detect DATABASE_URL and switch from MockStorage to real database:

```bash
npm run dev
# Should print: "Database connected via DATABASE_URL"
```

## Development Workflow

### Local Development (No Database Required)
```bash
# Uses MockStorage - no DATABASE_URL needed
npm run dev
```
- Data stored in-memory (lost on server restart)
- Perfect for UI development

> When you eventually set `DATABASE_URL`, the server will run a lightweight `SELECT 1` test at startup. If the hostname cannot be resolved (DNS/ENOTFOUND) it logs a warning and stays in MockStorage mode until you fix the connection.

### Production (Supabase Required)
1. Set DATABASE_URL to Supabase connection string
2. Run migrations: `npm run db:push`
3. Start server: `npm run dev` or `npm run start`

## Troubleshooting

### "DATABASE_URL not set"
- Create `.env.local` file with your Supabase connection string
- Restart the dev server

### Migration Fails
```bash
# Check connection is valid
psql $DATABASE_URL -c "SELECT version();"

# Reset and retry
npm run db:push
```

If you see `ENOTFOUND` (or similar DNS errors) from `npm run db:migrate` or the dev server logs, the Supabase hostname cannot be resolved from this machine. Double-check the connection string, ensure the host is reachable, or fall back to MockStorage until connectivity is restored.

### Need to Reset Database
Go to Supabase Dashboard → SQL Editor and run:
```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

## Architecture

### Storage Strategy
- **IStorage interface**: Abstract interface for data operations
- **DatabaseStorage**: Real PostgreSQL implementation (Drizzle ORM)
- **MockStorage**: In-memory implementation for development
- **Automatic selection**: Based on DATABASE_URL environment variable

### Migration System
- **Drizzle Kit**: Handles schema versioning
- **Auto-migrations**: On server startup (if enabled)
- **Reversible**: Full version control of schema changes

## Schema Overview

### Tables
- **jobs**: Core job queue with simulation state
- **logs**: Terminal logs with level/timestamp
- **artifacts**: Collected images with metadata

See [shared/schema.ts](../shared/schema.ts) for full schema definition.

## Environment Variables

| Variable | Required | Example | Purpose |
|----------|----------|---------|---------|
| DATABASE_URL | No (dev) | `postgresql://...` | PostgreSQL connection string |
| NODE_ENV | No | `development` | Environment mode |
| PORT | No | `5000` | Server port |
| HOST | No | `localhost` | Server hostname |

## Next Steps
1. Create Supabase project
2. Copy connection string to `.env.local`
3. Run `npm run db:push`
4. Start dev server: `npm run dev`
