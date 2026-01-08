# replit.md

## Overview

This is a full-stack web application that combines two main functions:

1. **Image Scraper System** - A backend job queue that collects images from public APIs (Wikimedia Commons, iNaturalist) with logging and artifact storage
2. **Movie Prop Terminal UI** - A theatrical "hacker terminal" interface designed for film production use, featuring a cyberpunk aesthetic with multiple switchable scene states

The application uses React with TypeScript for the frontend and Express.js for the backend, connected to a PostgreSQL database via Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, bundled via Vite
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state, local React state for UI
- **Styling**: Tailwind CSS with a custom cyberpunk theme (neon green/amber on dark backgrounds, scanline effects, JetBrains Mono font)
- **UI Components**: shadcn/ui component library with Radix UI primitives, plus custom terminal-styled components (CyberButton, CyberInput, TerminalCard)

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node
- **Database**: PostgreSQL with Drizzle ORM
- **Build**: Custom build script using esbuild for server bundling, Vite for client
- **API Design**: REST endpoints defined in `shared/routes.ts` with Zod schema validation

### Data Flow
1. Jobs are created via POST to `/api/jobs` with source and query parameters
2. ScraperManager processes jobs asynchronously, fetching from external APIs
3. Logs are written to database during processing for real-time terminal display
4. Artifacts (collected images) are stored with metadata

### Key Design Patterns
- **Shared Schema**: Database schema and Zod validators in `shared/` directory accessible to both client and server
- **Connector Pattern**: Scraper uses pluggable connectors (WikimediaConnector, INaturalistConnector) for different data sources
- **Scene State Machine**: Frontend BlackHatTerminal component manages theatrical states (INJECTION → LOCATING → ARMED → RUNNING → ERROR/TREASURY)

### Database Schema
Three main tables:
- `jobs` - Track scraping jobs with status, progress, and movie prop fields (target info, simulation state)
- `logs` - Per-job log entries with levels (info, warning, error, success)
- `artifacts` - Collected images with URLs and metadata

## External Dependencies

### Database
- **PostgreSQL** - Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM** - Schema definition, migrations, and queries

### External APIs (Scraper Sources)
- **Wikimedia Commons API** - Public domain image search
- **iNaturalist API** - Nature observation photos

### Key NPM Packages
- `@tanstack/react-query` - Data fetching and caching
- `drizzle-orm` + `drizzle-zod` - Database ORM with Zod integration
- `express` - HTTP server framework
- `zod` - Runtime schema validation
- `date-fns` - Date formatting
- `lucide-react` - Icon library
- Full shadcn/ui component suite via Radix UI primitives