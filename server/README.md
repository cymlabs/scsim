# Backend Architecture

## Directory Structure

```
server/
├── index.ts           # Express server entry point
├── routes.ts          # API endpoint definitions
├── config.ts          # Environment configuration loader
├── db.ts              # Drizzle ORM connection setup
├── db-init.ts         # Database initialization helpers
├── migrate.ts         # Migration runner script
├── storage.ts         # Data access layer (interface + implementations)
├── mock-storage.ts    # In-memory storage for development
├── scraper.ts         # Job processing and API scrapers
├── log-factory.ts     # Terminal log generation
├── state-machine.ts   # State machine logic
├── static.ts          # Static file serving
├── vite.ts            # Vite dev server setup
└── public/            # Static assets
```

## Core Components

### Config (`config.ts`)
Loads and validates environment variables from `.env.local` at startup. Provides a centralized config object for the entire application.

```typescript
import { config } from "./config";
config.databaseUrl;  // "postgresql://..."
config.isDevelopment; // boolean
```

### Storage Layer (`storage.ts`)
Abstract interface implemented by:
- **DatabaseStorage**: Real PostgreSQL via Drizzle ORM
- **MockStorage**: In-memory (no database required)

Automatically selects based on DATABASE_URL presence.

```typescript
// Routes just use this - don't care which storage
const job = await storage.createJob(jobData);
```

### Database (`db.ts`)
Drizzle ORM connection that's only initialized when DATABASE_URL is set. Safely handles the case where database isn't available.

### Routes (`routes.ts`)
REST API endpoints:
- `POST /api/jobs` - Create job
- `GET /api/jobs` - List jobs
- `GET /api/jobs/:id` - Get job details
- `GET /api/jobs/:id/stream` - SSE log streaming
- `GET /api/logs/:id` - Get job logs
- `GET /api/artifacts` - List artifacts

### Log Factory (`log-factory.ts`)
Generates theatrical "hacker terminal" logs for each simulation state (LOCATING, ARMED, RUNNING, ERROR, TREASURY). Uses seeded random for deterministic replay.

### Scraper (`scraper.ts`)
Background job processor that:
1. Manages job state transitions
2. Fetches data from external APIs
3. Streams logs to clients
4. Stores artifacts

## Data Flow

```
Client POST /api/jobs
    ↓
routes.ts: createJob()
    ↓
storage.createJob() → MockStorage or DatabaseStorage
    ↓
Job stored (state = LOCATING)
    ↓
scraper.processJob() starts in background
    ↓
[LOCATING → ARMED → RUNNING → TREASURY/ERROR]
    ↓
Logs streamed to clients via SSE
```

## Environment Configuration

### Development (No Database)
```bash
npm run dev
# Uses MockStorage
# Data lost on server restart
```

### Development (With Supabase)
```bash
# Create .env.local
DATABASE_URL=postgresql://...

npm run dev
# Validates the Supabase connection via `SELECT 1`
# Use `npm run db:push`/`npm run db:migrate` before starting to provision the schema
# Falls back to MockStorage if the host cannot be reached
```

### Production
```bash
DATABASE_URL=postgresql://... npm run start
# Must have migrations already applied
```

## Key Patterns

### 1. Interface-Based Storage
```typescript
interface IStorage {
  createJob(job: InsertJob): Promise<Job>;
  // ... other methods
}

// Can swap implementations without changing routes
const storage: IStorage = hasDB ? new DatabaseStorage() : new MockStorage();
```

### 2. Deterministic Randomness
```typescript
// Same seed = same logs every time (perfect for film takes)
const random = createSeededRandom(job.seed);
const randomValue = random(); // 0-1
```

### 3. Async Job Processing
```typescript
// API returns immediately
res.json(job);

// Processing happens in background
scraper.processJob(job).catch(console.error);
```

### 4. SSE Streaming
```typescript
// Clients stream logs in real-time
res.setHeader("Content-Type", "text/event-stream");
// Logs written to DB + sent to client
```

## Migration System

### Create Schema
1. Modify `shared/schema.ts`
2. Run: `npm run db:push` (Drizzle auto-generates migration)
3. Migration appears in `migrations/` folder

### Run Migrations
```bash
# Manual
npm run db:migrate

```

> The dev server now only checks connectivity. If `npm run dev` logs a DNS/ENOTFOUND warning it keeps using MockStorage, so ensure the schema exists by running the migration commands before starting.

### View Schema
```bash
npm run db:studio
# Opens Drizzle Studio at localhost:5555
```

## Testing

### Create a test job (dev mode):
```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "source": "wikimedia",
    "query": "mountains",
    "targetUsername": "testuser",
    "platform": "Instagram",
    "targetName": "Test User"
  }'
```

### Stream logs:
```bash
curl http://localhost:5000/api/jobs/1/stream
```

## Troubleshooting

### App starts with MockStorage
- OK for development
- To use Supabase: Set DATABASE_URL in `.env.local`
- The server additionally performs a lightweight `SELECT 1`; DNS errors keep MockStorage enabled and the warning will describe the missing hostname, so double-check the connection string or network.

### Migrations fail
```bash
# Check connection
psql $DATABASE_URL -c "SELECT version();"

# Reset if needed
npm run db:push --force
```

### Port already in use
```bash
PORT=3000 npm run dev
```

## Next Steps
1. Set up Supabase project
2. Copy connection string to `.env.local`
3. Run `npm run db:push` to create tables
4. Start dev server: `npm run dev`
