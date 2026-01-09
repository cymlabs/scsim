# Backend API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Currently no authentication required (development mode). Add auth before production.

## Endpoints

### Jobs

#### Create Job
```http
POST /api/jobs
Content-Type: application/json

{
  "source": "wikimedia" | "inaturalist" | "snap",
  "query": "search term",
  "targetUsername": "username",
  "platform": "Instagram" | "Snapchat" | "Facebook",
  "targetName": "Full Name",
  "targetPhotoUrl": "https://...",  [optional]
  "directorNotes": "narrative notes" [optional]
}
```

**Response (201):**
```json
{
  "id": 1,
  "source": "wikimedia",
  "query": "mountains",
  "status": "pending",
  "simulationState": "LOCATING",
  "targetUsername": "testuser",
  "platform": "Instagram",
  "targetName": "Test User",
  "seed": "abc123def456",
  "createdAt": "2025-01-08T20:37:00Z",
  "updatedAt": "2025-01-08T20:37:00Z"
}
```

#### List All Jobs
```http
GET /api/jobs
```

**Response (200):**
```json
[
  {
    "id": 1,
    "source": "wikimedia",
    "query": "mountains",
    "status": "completed",
    "simulationState": "TREASURY",
    "targetUsername": "testuser",
    "platform": "Instagram",
    "targetName": "Test User",
    "seed": "abc123def456",
    "createdAt": "2025-01-08T20:37:00Z",
    "updatedAt": "2025-01-08T21:00:00Z"
  }
]
```

#### Get Job By ID
```http
GET /api/jobs/{id}
```

**Response (200):**
```json
{
  "id": 1,
  "source": "wikimedia",
  "query": "mountains",
  "status": "completed",
  "simulationState": "TREASURY",
  "targetUsername": "testuser",
  "platform": "Instagram",
  "targetName": "Test User",
  "targetPhotoUrl": "https://...",
  "logId": "BDSR7X9QM2K1",
  "directorNotes": "test run",
  "seed": "abc123def456",
  "progress": 100,
  "total": 45,
  "createdAt": "2025-01-08T20:37:00Z",
  "updatedAt": "2025-01-08T21:00:00Z"
}
```

**Response (404):**
```json
{
  "message": "Job not found"
}
```

### Logs

#### Stream Job Logs (SSE)
```http
GET /api/jobs/{id}/stream
```

**Stream Response:**
```
event: log
data: {
  "id": 1,
  "jobId": 1,
  "message": ">> Scanning for target metadata",
  "level": "info",
  "timestamp": "2025-01-08T20:37:01Z"
}

event: log
data: {
  "id": 2,
  "jobId": 1,
  "message": "[dns.resolver] A record lookup: /net/tcp",
  "level": "info",
  "timestamp": "2025-01-08T20:37:02Z"
}
```

**Levels:**
- `info` - Neutral information
- `success` - Successful operation
- `warning` - Warning message
- `error` - Error message

#### Get All Job Logs
```http
GET /api/logs/{jobId}
```

**Response (200):**
```json
[
  {
    "id": 45,
    "jobId": 1,
    "message": "Extraction complete",
    "level": "success",
    "timestamp": "2025-01-08T20:37:35Z"
  },
  {
    "id": 44,
    "jobId": 1,
    "message": "[cleanup] Erasing operational footprints",
    "level": "info",
    "timestamp": "2025-01-08T20:37:32Z"
  }
]
```

### Artifacts

#### List All Artifacts
```http
GET /api/artifacts
```

**Response (200):**
```json
[
  {
    "id": 1,
    "jobId": 1,
    "url": "https://commons.wikimedia.org/wiki/File:Mountain.jpg",
    "sourceUrl": "https://commons.wikimedia.org",
    "metadata": {
      "license": "CC-BY-SA-4.0",
      "author": "John Doe",
      "title": "Mountain Peak"
    },
    "hash": "sha256:abc123...",
    "createdAt": "2025-01-08T20:37:05Z"
  }
]
```

## State Diagram

```
        ┌─────────┐
        │LOCATING │ (Initial - scanning target)
        └────┬────┘
             │ [VERIFY event]
             ↓
        ┌─────────┐
        │  ARMED  │ (Verified - ready to execute)
        └────┬────┘
             │ [ARM event]
             ↓
        ┌──────────┐
        │ RUNNING  │ (Executing - data extraction)
        └────┬─────┘
             │ [EXECUTE event]
             ├─→ ┌──────────┐
             │   │ TREASURY │ (Success - results collected)
             │   └──────────┘
             │
             └─→ [CRASH event]
                 │
                 ↓
             ┌───────┐
             │ ERROR │ (Failed - defenses detected)
             └───┬───┘
                 │ [RESET event]
                 ↓
             LOCATING (restart)
```

## Error Handling

### Bad Request (400)
```json
{
  "message": "Validation error details"
}
```

### Not Found (404)
```json
{
  "message": "Resource not found"
}
```

### Server Error (500)
```json
{
  "message": "Internal server error"
}
```

## Rate Limiting
Currently no rate limiting. Implement before production.

## Best Practices

### Create and Stream Job
```javascript
// 1. Create job
const response = await fetch('/api/jobs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    source: 'wikimedia',
    query: 'test',
    targetUsername: 'user123',
    platform: 'Instagram',
    targetName: 'Test User'
  })
});

const job = await response.json();

// 2. Stream logs in real-time
const eventSource = new EventSource(`/api/jobs/${job.id}/stream`);
eventSource.addEventListener('log', (event) => {
  const log = JSON.parse(event.data);
  console.log(log.message);
});

// 3. Poll job status
const checkStatus = async () => {
  const res = await fetch(`/api/jobs/${job.id}`);
  const job = await res.json();
  console.log('State:', job.simulationState); // LOCATING, ARMED, RUNNING, TREASURY, ERROR
};
```

## Development Testing

### Create Test Job
```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "source": "wikimedia",
    "query": "mountains",
    "targetUsername": "testuser",
    "platform": "Instagram",
    "targetName": "Test Target"
  }'
```

### Stream Logs
```bash
curl http://localhost:5000/api/jobs/1/stream
```

### Get All Jobs
```bash
curl http://localhost:5000/api/jobs
```

## Migration Notes

### From MockStorage to PostgreSQL
When DATABASE_URL is set:
1. Server automatically uses DatabaseStorage
2. All new jobs stored in PostgreSQL
3. Old MockStorage data is discarded
4. No migration script needed

### Database-First Development
```bash
# Set up Supabase
npm run db:setup

# Apply migrations
npm run db:push

# Start server (auto-uses PostgreSQL)
npm run dev
```
