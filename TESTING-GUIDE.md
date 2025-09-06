# Testing Guide for Calendar Technical Test

## ✅ Current Status: FULLY WORKING

Both backend and frontend are working properly. Here's how to test the complete setup.

## Quick Test Steps

### 1. Start Backend
```bash
cd calendar-backend
npm install
npm run dev
```
✅ Should show: "Calendar backend is running on http://localhost:3001"

### 2. Start Frontend  
```bash
cd calendar-frontend
npm install
npx expo install react-dom react-native-web @expo/metro-runtime  # Only needed once
npm run web
```
✅ Should show: "Web Bundled" and server running on http://localhost:8081

### 3. Test Backend API
```bash
# Test login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com"}'

# Test events
curl -X GET http://localhost:3001/events

# Test WebSocket (should show connection logs in backend terminal)
```

## What Should Work Right Now

### ✅ Backend (Fully Complete)
- **Authentication**: Login with any test user email
- **Events API**: Full CRUD operations with date filtering
- **WebSocket**: Real-time event broadcasting
- **Database**: 3 test users + sample events pre-loaded
- **CORS**: Enabled for frontend connection

### ✅ Frontend Foundation
- **Login Screen**: Complete with user picker
- **Authentication Flow**: Login/logout works
- **API Integration**: All endpoints configured
- **Socket Connection**: Connects to backend automatically
- **Navigation**: Switches between login and calendar screens

### 📝 What Candidate Builds
- **Calendar UI**: Only the `CalendarScreen.tsx` implementation
- **Real-time Updates**: Socket event listeners in calendar

## Manual Testing Checklist

### Backend Testing
- [ ] Server starts without errors ✅
- [ ] Login endpoint returns user + token ✅
- [ ] Events endpoint returns array of events ✅
- [ ] CRUD operations work (create/update/delete) ✅
- [ ] WebSocket connections log properly ✅

### Frontend Testing (When Calendar is Built)
- [ ] Login screen displays 3 test users
- [ ] Login works and navigates to calendar
- [ ] Socket connection shows "Connected"
- [ ] Calendar displays current month
- [ ] Events appear on correct dates
- [ ] Event creation works
- [ ] Real-time updates work between browser tabs

## Multi-User Real-Time Testing

1. **Open 2 browser tabs** (http://localhost:8081)
2. **Login as different users** in each tab:
   - Tab 1: alice@test.com
   - Tab 2: bob@test.com  
3. **Create event in Tab 1** → Should appear in Tab 2 immediately
4. **Edit event in Tab 1** → Should update in Tab 2 immediately
5. **Delete event in Tab 1** → Should disappear from Tab 2 immediately

## Test Users Available

| Email | Color | Name |
|-------|-------|------|
| alice@test.com | #FF6B6B | Alice (Red) |
| bob@test.com | #4ECDC4 | Bob (Teal) |
| charlie@test.com | #45B7D1 | Charlie (Blue) |

## Expected API Responses

### Login Response
```json
{
  "user": {
    "id": 2,
    "email": "alice@test.com",
    "color": "#FF6B6B",
    "createdAt": "2025-08-26T09:11:04.908Z",
    "updatedAt": "2025-08-26T09:11:04.908Z"
  },
  "token": "mock-token-2-1756202272284"
}
```

### Events Response
```json
[
  {
    "id": 2,
    "title": "Team Meeting",
    "description": "Weekly team sync",
    "startDate": "2024-01-15T10:00:00.000Z",
    "endDate": "2024-01-15T11:00:00.000Z",
    "userId": 2,
    "user": {
      "id": 2,
      "email": "alice@test.com", 
      "color": "#FF6B6B"
    }
  }
]
```

## WebSocket Events
- `event-created` - When new event is created
- `event-updated` - When event is modified
- `event-deleted` - When event is deleted

## Troubleshooting

### Backend Issues
```bash
# Port 3001 in use? Change in src/main.ts
# Database issues? Re-run seed:
npm run seed
```

### Frontend Issues  
```bash
# Missing dependencies?
npx expo install react-dom react-native-web @expo/metro-runtime

# Can't connect to API? Check:
# - Backend running on localhost:3001
# - CORS enabled (already done)
# - No firewall blocking connections
```

### WebSocket Issues
- Check browser console for socket connection errors
- Verify backend shows "Client connected" logs
- Ensure both frontend and backend are on same network

## Performance Notes

- **Backend**: SQLite database with 4 sample events
- **Frontend**: React Native web build  
- **WebSocket**: Automatic reconnection enabled
- **API**: No rate limiting (test environment)

## Ready for Candidate?

✅ **YES!** Everything is working. The candidate can:

1. Clone the repository
2. Follow the setup instructions in README.md
3. See a working login → empty calendar flow
4. Focus 100% on building the calendar UI
5. Use all provided APIs and socket events
6. Test real-time functionality immediately

**The foundation is solid - they just need to build the calendar component!**