# Calendar Technical Test

This is a technical test for React Native developers. The test consists of a fully working backend API and a minimal frontend with authentication. **Your task is to build the calendar functionality from scratch**.

## Project Structure

```
calendar-technical-test/
├── calendar-backend/     # ✅ Complete NestJS backend (DO NOT MODIFY)
├── calendar-frontend/    # 🔨 React Native app (BUILD THE CALENDAR HERE)
├── README.md            # This file
└── TASKS.md             # Detailed requirements
```

## What's Already Built (DO NOT MODIFY)

### Backend (NestJS + Prisma + SQLite)
- ✅ Complete REST API with all endpoints
- ✅ WebSocket server for real-time updates
- ✅ Database with 3 test users
- ✅ CORS enabled for frontend connection

### Frontend Foundation
- ✅ Authentication system with login screen
- ✅ API service layer with all endpoints configured
- ✅ Socket.io connection setup
- ✅ Navigation between login and calendar screens
- ✅ TypeScript interfaces for all data types

## What You Need to Build

**ONLY** implement the calendar functionality in `CalendarScreen.tsx`. Everything else is already working.

See `TASKS.md` for detailed requirements.

## Setup Instructions

### 1. Backend Setup

```bash
cd calendar-backend
npm install
npm run dev
```

The backend will start on `http://localhost:3001`

### 2. Frontend Setup

```bash
cd calendar-frontend
npm install
npm run web  # or npm run ios / npm run android
```

### 3. Test the Setup

1. Start the backend first
2. Start the frontend
3. You should see a login screen with 3 test users
4. Login should work and navigate to an empty calendar screen
5. Check that socket connection shows "Connected" in the calendar screen

## Test Users

The database is pre-populated with these users:

| Email | Color | Password |
|-------|--------|----------|
| alice@test.com | #FF6B6B (Red) | Not needed |
| bob@test.com | #4ECDC4 (Teal) | Not needed |
| charlie@test.com | #45B7D1 (Blue) | Not needed |

## API Documentation

### Authentication

**POST** `/auth/login`
```json
{
  "email": "alice@test.com"
}
```

Response:
```json
{
  "user": {
    "id": 1,
    "email": "alice@test.com", 
    "color": "#FF6B6B"
  },
  "token": "mock-token-1-123456789"
}
```

**GET** `/auth/me`
- Headers: `Authorization: Bearer <token>`
- Returns current user info

### Events

**GET** `/events?from=2024-01-01&to=2024-01-31`
- Optional query params: `from`, `to` (ISO date strings)
- Returns array of events

**GET** `/events/:id`
- Returns single event

**POST** `/events`
```json
{
  "title": "Meeting",
  "description": "Team sync", 
  "startDate": "2024-01-15T10:00:00Z",
  "endDate": "2024-01-15T11:00:00Z",
  "userId": 1
}
```

**PATCH** `/events/:id`
- Same fields as POST, all optional

**DELETE** `/events/:id`
- Deletes event

### WebSocket Events

The frontend is already connected. Listen for these events:

- `event-created` - New event was created
- `event-updated` - Event was modified  
- `event-deleted` - Event was deleted (receives `{id: number}`)

## Available Libraries

The frontend already includes:

- React Navigation (stack navigator)
- AsyncStorage (for token persistence)
- Socket.io-client (for real-time updates)
- Axios (for API calls)
- React Native Picker

**DO NOT install additional calendar libraries** - build the calendar component yourself.

## Evaluation Criteria

You will be evaluated on:

1. **Component Architecture** - Clean, reusable calendar components
2. **State Management** - Proper handling of events and real-time updates
3. **API Integration** - Correct use of provided endpoints
4. **WebSocket Implementation** - Real-time calendar updates
5. **Code Quality** - TypeScript usage, error handling, clean code
6. **UI/UX** - Intuitive calendar interface

## Time Expectation

This test should take 2-4 hours depending on your experience level.

## Questions?

If you have questions about the requirements or find issues with the provided code, please ask your interviewer.

Good luck! 🚀