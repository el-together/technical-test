# Calendar Technical Test - Handover Document

## 📋 Project Summary

**Status**: ✅ Complete and Ready for Candidates
**Time to Complete**: 2-4 hours for candidates
**Technologies**: NestJS, React Native, Prisma, SQLite, WebSockets

## 🎯 What This Tests

- **React Native** component development
- **State management** for complex UI
- **REST API integration** 
- **WebSocket real-time updates**
- **TypeScript** usage
- **Code architecture** and organization

## 🚀 Quick Setup for Your Team

### 1. Create Your Company Repository
```bash
# Extract the provided files
# Push to your company's GitHub/GitLab
git init
git add .
git commit -m "Initial commit: Calendar technical test"
git remote add origin YOUR_COMPANY_REPO_URL
git push -u origin main
```

### 2. Share with Candidates
- **Public repo**: Candidates can fork directly
- **Private repo**: Give read access, they submit PRs
- **ZIP download**: From your repo's releases/downloads

### 3. Candidate Instructions
Direct them to the `README.md` for complete setup instructions.

## 📁 Repository Structure

```
calendar-technical-test/
├── calendar-backend/           # ✅ COMPLETE - DO NOT MODIFY
│   ├── src/auth/              # Authentication with 3 test users
│   ├── src/events/            # Events CRUD + WebSocket
│   ├── src/prisma/            # Database service
│   └── prisma/                # Schema + seed data
│
├── calendar-frontend/          # 🔨 CANDIDATE IMPLEMENTS CALENDAR
│   ├── src/contexts/          # ✅ Auth + Socket contexts ready
│   ├── src/services/          # ✅ API layer complete
│   ├── src/screens/           # ✅ Login complete, Calendar empty
│   └── src/types/             # ✅ TypeScript interfaces
│
├── README.md                   # Setup instructions for candidates
├── TASKS.md                    # Detailed requirements
└── TESTING-GUIDE.md           # How to test the solution
```

## ⚡ What Works Right Now

### Backend (100% Complete)
- ✅ NestJS server with TypeScript
- ✅ Authentication endpoints (`POST /auth/login`, `GET /auth/me`)
- ✅ Events CRUD API (`GET/POST/PATCH/DELETE /events`)
- ✅ WebSocket gateway for real-time updates
- ✅ SQLite database with Prisma ORM
- ✅ 3 test users pre-seeded (Alice, Bob, Charlie)
- ✅ Sample events for testing
- ✅ CORS enabled for frontend

### Frontend Foundation (Ready for Development)
- ✅ React Native + Expo + TypeScript
- ✅ Navigation (login ↔ calendar screens)
- ✅ Complete authentication system
- ✅ API service layer (all endpoints configured)
- ✅ Socket.io connection setup
- ✅ TypeScript interfaces for all data
- 📝 **Empty CalendarScreen.tsx** (candidate implements this)

## 🧪 Testing the Setup

### Quick Verification
```bash
# Start backend
cd calendar-backend && npm install && npm run dev

# Start frontend (separate terminal)
cd calendar-frontend && npm install && npm run web

# Test API
curl -X GET http://localhost:3001/events
```

### What Should Work
1. **Login screen** with 3 test users
2. **Authentication flow** (login → calendar screen)
3. **Socket connection** shows "Connected" 
4. **Empty calendar** with clear TODO instructions
5. **API calls** work from frontend to backend

## 👥 Test Users

| Email | Color | For Testing |
|-------|--------|-------------|
| alice@test.com | Red (#FF6B6B) | Primary test user |
| bob@test.com | Teal (#4ECDC4) | Secondary user |
| charlie@test.com | Blue (#45B7D1) | Third user |

*No passwords needed - just email for login*

## 📝 What Candidates Must Build

**ONLY** the calendar functionality in `src/screens/CalendarScreen.tsx`:

1. **Month view calendar grid** (7x6 grid of days)
2. **Display events** from API with user colors
3. **Event creation** form/modal
4. **Event editing/deletion** (own events only)
5. **Real-time updates** via WebSocket events:
   - Listen for `event-created`, `event-updated`, `event-deleted`
   - Update calendar in real-time
6. **Month navigation** (previous/next)

## 🎓 Evaluation Criteria

Rate candidates on:
- **Component Architecture**: Clean, reusable components
- **State Management**: Proper handling of events and real-time sync
- **API Integration**: Correct use of provided endpoints  
- **WebSocket Implementation**: Real-time calendar updates
- **Code Quality**: TypeScript, error handling, organization
- **UI/UX**: Intuitive calendar interface

## 🔧 Troubleshooting

### Common Issues
- **Port conflicts**: Backend uses 3001, frontend uses 8081
- **CORS errors**: Already configured, shouldn't happen
- **WebSocket connection fails**: Check both services are running
- **Build errors**: Usually missing dependencies - check package.json

### Support Checklist
- All dependencies listed in package.json
- Complete setup instructions in README.md
- Working example API calls in documentation
- Clear error messages in code

## 📊 Expected Timeline

**For candidates:**
- **Phase 1** (45 min): Basic calendar grid
- **Phase 2** (45 min): Display events from API  
- **Phase 3** (45 min): Event creation
- **Phase 4** (30 min): Event editing/deletion
- **Phase 5** (30 min): Real-time updates
- **Phase 6** (15 min): Polish & testing

## 📮 Candidate Submission

Candidates should submit:
- Completed `CalendarScreen.tsx` 
- Any additional components they created
- Brief explanation of their approach
- Screenshots/video of working calendar

## ✅ Ready to Use

This technical test is **production-ready** and has been fully tested:
- Backend starts without errors
- Frontend connects and authenticates
- APIs return proper responses
- WebSocket connections work
- Documentation is complete
- Mobile UI scaling is appropriate for React Native

**You can immediately start using this for candidate evaluation!**

---

*Created by Claude Code - Full stack calendar technical test*