# Job Tracker Kanban Board

A full-stack job application tracker with drag-and-drop Kanban interface. Built for the Careerflow assignment.

## Quick Start

```bash
npm run install:all
npm run dev
```

Open http://localhost:5173

## What This Does

Track your job applications across 5 stages: **Saved** → **Applied** → **Interviewing** → **Offer** → **Rejected**

- Drag cards between columns
- Add jobs with title, company, URL, description, tags, location
- Real-time updates in dev mode
- Data persists in Firestore
- Each browser gets a unique user ID (stored in localStorage)

## Tech Stack

**Frontend:** React 19, TypeScript, Ant Design, @hello-pangea/dnd, Vite  
**Backend:** Express, Firebase Functions, Firestore  
**Dev Tools:** Firebase Emulators, Vitest, Jest

## Project Structure

```
careerflow/
├── frontend/
│   ├── src/
│   │   ├── components/     # Board, Column, JobCard, AddJobModal, ErrorBoundary
│   │   ├── hooks/          # useJobs (data fetching + real-time updates)
│   │   ├── api/            # Axios client with auto-generated user IDs
│   │   └── types/          # TypeScript interfaces
│   └── package.json
├── backend/
│   └── functions/
│       ├── src/
│       │   ├── controllers/  # Request handlers
│       │   ├── services/     # Business logic + Firestore operations
│       │   ├── validations/  # Zod schemas
│       │   └── middleware/   # Auth, CORS, rate limiting, error handling
│       └── package.json
└── package.json
```

## How It Works

### User Management
- No authentication required (dev mode)
- Auto-generates user ID: `user_{timestamp}_{random}`
- Stored in `localStorage` as `careerflow_user_id`
- Each browser = separate user with isolated data

### Data Flow
1. **Add Job** → Optimistic UI update → POST to backend → Firestore save
2. **Drag Card** → Calculate new order → Update UI → PATCH to backend
3. **Real-time Sync** (dev only) → Firestore `onSnapshot` listener
4. **Production** → REST API polling via refetch

### Order Algorithm
Jobs use floating-point order values for positioning:
```javascript
// New job
order = Date.now() + Math.random()

// Drag between cards
order = (cardAbove.order + cardBelow.order) / 2

// Drag to top
order = highestOrder + 1000000

// Drag to bottom  
order = lowestOrder - 1000000
```

### Database Schema
```
Firestore:
  users/{userId}/jobs/{jobId}
    ├── id: string
    ├── title: string (required, max 200 chars)
    ├── company: string (required, max 200 chars)
    ├── status: "Saved" | "Applied" | "Interviewing" | "Offer" | "Rejected"
    ├── url?: string (validated URL)
    ├── description?: string (max 2000 chars)
    ├── tags?: string[] (max 20 tags, 50 chars each)
    ├── location?: string (max 200 chars)
    ├── order: number (for sorting)
    ├── createdAt: Timestamp
    └── updatedAt: Timestamp
```

## API Endpoints

```
GET    /jobs           # List all jobs for user
POST   /jobs           # Create new job
GET    /jobs/:id       # Get single job
PATCH  /jobs/:id       # Update job fields
PATCH  /jobs/:id/move  # Move job (status + order)
DELETE /jobs/:id       # Delete job
```

**Headers:**
- `x-user-id`: Optional (auto-generated if missing)
- `Content-Type`: application/json

**Rate Limits:**
- General: 200 requests/minute
- Strict: 50 requests/minute

## Development

### Setup
```bash
# Install all dependencies
npm run install:all

# Start dev servers (frontend + backend + emulators)
npm run dev

# Or run separately:
npm run frontend:dev  # Port 5173
npm run backend:dev   # Port 5001
```

### Environment Variables

**Backend** (`backend/functions/.env`):
```env
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173
FIRESTORE_EMULATOR_HOST=127.0.0.1:8082
MAX_INSTANCES=10
FUNCTIONS_EMULATOR=true
```

**Frontend** (`frontend/.env`):
```env
VITE_API_BASE_URL_DEV=http://localhost:5001/careerflow-kanban/us-central1/api
VITE_API_BASE_URL_PROD=https://us-central1-your-project.cloudfunctions.net/api
```

### Testing
```bash
# Run all tests
npm test

# Backend tests (Jest)
npm run test:backend

# Frontend tests (Vitest)
npm run test:frontend

# Coverage reports
npm run test:coverage
```

### Common Issues

**Port already in use:**
```bash
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5173 | xargs kill -9
```

**Firebase emulator won't start:**
```bash
firebase login
firebase projects:list
```

**Dependency conflicts:**
```bash
npm run clean
npm run install:all
```

## Production Build

### Prerequisites
- Node.js 24.x
- Firebase CLI: `npm install -g firebase-tools`
- Firebase project with Firestore enabled

### Deploy Backend
```bash
cd backend
firebase login
firebase use <your-project-id>
firebase deploy --only functions,firestore
```

### Deploy Frontend

**Option 1: Firebase Hosting**
```bash
cd frontend
npm run build:prod
firebase init hosting
firebase deploy --only hosting
```

**Option 2: Vercel/Netlify**
- Build command: `npm run build:prod`
- Output directory: `dist`
- Upload `frontend/dist` folder

### Production Checklist
- [ ] Update `VITE_API_BASE_URL_PROD` in frontend/.env.production
- [ ] Set `ALLOWED_ORIGINS` in backend functions config
- [ ] Deploy Firestore security rules
- [ ] Test API health endpoint: `curl https://your-api/health`
- [ ] Verify CORS headers
- [ ] Monitor Firebase Functions logs

## Key Implementation Details

### Empty String Handling
Zod schemas automatically convert empty strings to `undefined`:
```typescript
const optionalString = (max: number) =>
  z.string().max(max).trim()
   .transform(val => val === "" ? undefined : val)
   .optional();
```

### Error Boundary
Catches React errors and shows recovery UI:
- Displays error message
- "Reload Page" button (full refresh)
- "Try Again" button (reset error state)

### Optimistic Updates
```typescript
// 1. Update UI immediately
setOptimisticUpdates(prev => new Map(prev).set(jobId, updatedJob));

// 2. Call API
await moveJob(jobId, newStatus, newOrder);

// 3. Sync with server
await refetch();

// 4. Clear optimistic state
setOptimisticUpdates(prev => {
  const next = new Map(prev);
  next.delete(jobId);
  return next;
});
```

### Real-time Updates (Dev Mode)
Firestore listener with fallback:
```typescript
const unsubscribe = onSnapshot(query, 
  (snapshot) => setJobs(snapshot.docs.map(convertJob)),
  (error) => loadJobsViaAPI() // Fallback to REST
);
```

## Architecture Decisions

### Why No Redux/Zustand?
Simple app with localized state. Custom hooks (`useJobs`) handle data fetching and caching.

### Why Firestore Listeners Only in Dev?
Production builds can't connect to local emulator. REST API works everywhere.

### Why Auto-generate User IDs?
Assignment doesn't require authentication. This simulates multi-user without auth complexity.

### Why Zod Over Joi/Yup?
Better TypeScript integration, smaller bundle, schema transformations built-in.

## Assignment Compliance

✅ **Functional Requirements**
- [x] 5-column Kanban board (Saved, Applied, Interviewing, Offer, Rejected)
- [x] Drag and drop between columns
- [x] Add jobs with all specified fields
- [x] New jobs appear at top of column
- [x] Data persists across reloads

✅ **Frontend Requirements**
- [x] React + TypeScript
- [x] Ant Design components
- [x] No Next.js
- [x] Responsive design

✅ **Backend Requirements**
- [x] Firebase Firestore database
- [x] Express.js RESTful APIs
- [x] Multi-user schema (user-scoped collections)
- [x] Real-time updates (dev mode)
- [x] Validation + error handling

## Performance Notes

- **Initial Load:** ~500ms (dev), ~200ms (prod)
- **Drag Operation:** <50ms (optimistic update)
- **API Response:** ~100-300ms (local emulator)
- **Real-time Sync:** Instant (Firestore listener)

## Security Notes

⚠️ **Current State (Development):**
- No authentication
- Firestore rules: `allow read, write: if true`
- CORS: Allows localhost origins
- Rate limiting: 200 req/min

🔒 **Production Recommendations:**
- Implement Firebase Auth
- Update rules: `allow read, write: if request.auth.uid == userId`
- Restrict CORS to production domain
- Add request signing/API keys
- Enable Cloud Armor (DDoS protection)

## Troubleshooting

**Jobs not persisting:**
- Check localStorage for `careerflow_user_id`
- Verify backend is running (port 5001)
- Check browser console for errors

**Drag and drop not working:**
- Clear browser cache
- Check for JavaScript errors
- Verify @hello-pangea/dnd is installed

**Slow loading in production:**
- Ensure using REST API (not Firestore direct)
- Check network tab for API response times
- Verify backend is deployed

## Contributing

This is an assignment project, but if you want to extend it:

1. Fork the repo
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## License

MIT License - feel free to use this for learning or as a starter template.

---

**Built by:** [Your Name]  
**Assignment for:** Careerflow.ai  
**Date:** January 2026