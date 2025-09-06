# Calendar Implementation Tasks

Your task is to implement a fully functional calendar in `src/screens/CalendarScreen.tsx`. The authentication, API layer, and socket connection are already working.

## Required Features

### 1. Calendar Month View 📅
- [ ] Display current month with a grid of days (7 columns x 5-6 rows)
- [ ] Show day numbers (1-31) in appropriate cells
- [ ] Highlight today's date
- [ ] Show previous month's trailing days and next month's leading days in muted colors
- [ ] Add month navigation (Previous/Next buttons)
- [ ] Display current month and year in header

### 2. Events Display 📋
- [ ] Fetch events from API when calendar loads (`/events` endpoint)
- [ ] Display events on their respective calendar dates
- [ ] Use the user's color for their own events
- [ ] Use other users' colors for their events
- [ ] Handle multiple events on the same day (stacked or scrollable)
- [ ] Show event time and title in calendar cells

### 3. Event Creation ➕
- [ ] Add "Create Event" button or modal trigger
- [ ] Create event form with fields:
  - [ ] Title (required)
  - [ ] Description (optional) 
  - [ ] Start date & time
  - [ ] End date & time
- [ ] Use current logged-in user as event creator
- [ ] Call `POST /events` API endpoint
- [ ] Show success/error feedback
- [ ] Clear form after successful creation

### 4. Event Management ✏️
- [ ] Make events tappable to show details
- [ ] Event detail view/modal showing:
  - [ ] Full event information
  - [ ] Creator info (name, color)
  - [ ] Edit button (only for own events)
  - [ ] Delete button (only for own events)
- [ ] Edit event functionality:
  - [ ] Pre-fill form with current values
  - [ ] Call `PATCH /events/:id` API
  - [ ] Update calendar after edit
- [ ] Delete event functionality:
  - [ ] Confirmation dialog
  - [ ] Call `DELETE /events/:id` API
  - [ ] Remove from calendar after delete

### 5. Real-time Updates 🔄
- [ ] Listen to socket events using the provided `useSocket` hook
- [ ] Handle `event-created`: Add new event to calendar view
- [ ] Handle `event-updated`: Update existing event in calendar view  
- [ ] Handle `event-deleted`: Remove event from calendar view
- [ ] Show visual indication when events are updated by other users
- [ ] Ensure calendar stays in sync with database

### 6. Date Navigation 🗓️
- [ ] Month navigation (previous/next month)
- [ ] Optional: Jump to specific month/year
- [ ] Filter events by visible month for better performance
- [ ] Update API calls when month changes (`?from=X&to=Y` params)

## Technical Requirements

### State Management
- [ ] Manage calendar events in component state
- [ ] Handle loading states during API calls
- [ ] Manage selected date, current month, etc.
- [ ] Real-time synchronization with socket events

### Error Handling  
- [ ] Handle API call failures gracefully
- [ ] Show user-friendly error messages
- [ ] Handle network connectivity issues
- [ ] Validate form inputs before submission

### TypeScript Usage
- [ ] Use provided interfaces from `src/types/index.ts`
- [ ] Type all component props and state
- [ ] No `any` types (use proper TypeScript)

### Code Organization
- [ ] Break calendar into logical components (CalendarGrid, EventItem, etc.)
- [ ] Separate concerns (UI components, business logic, API calls)
- [ ] Reusable components where appropriate
- [ ] Clean, readable component structure

## UI/UX Guidelines

### Visual Design
- [ ] Clean, modern calendar appearance
- [ ] Clear visual hierarchy (month header, day cells, events)
- [ ] Responsive design (works on mobile and web)
- [ ] Consistent spacing and typography
- [ ] Use user colors for visual event distinction

### User Experience
- [ ] Intuitive navigation and interaction
- [ ] Loading indicators during API calls
- [ ] Clear feedback for user actions (create, edit, delete)
- [ ] Smooth transitions and animations (optional)
- [ ] Accessible touch targets on mobile

### Performance
- [ ] Efficient re-renders (avoid unnecessary updates)
- [ ] Lazy load events for better performance
- [ ] Smooth scrolling and interactions
- [ ] Handle large numbers of events gracefully

## Optional Enhancements (Bonus)

If you finish early, consider adding:

- [ ] Week view or day view options
- [ ] Drag and drop to move events
- [ ] Event duration visualization (multi-day events)
- [ ] Search/filter events
- [ ] Event categories or tags
- [ ] Recurring events
- [ ] Push notifications for upcoming events
- [ ] Export calendar data

## Testing Your Implementation

### Manual Testing Checklist
- [ ] Login with each test user works
- [ ] Calendar displays current month correctly
- [ ] Can navigate between months
- [ ] Events display with correct colors
- [ ] Can create new events
- [ ] Can edit own events (but not others')
- [ ] Can delete own events (but not others')
- [ ] Socket connection shows "Connected"
- [ ] Real-time updates work (test with multiple browser tabs)

### Multi-user Testing
1. Open two browser tabs
2. Login as different users in each tab
3. Create an event in one tab
4. Verify it appears in real-time in the other tab
5. Edit/delete events and verify real-time sync

## Submission

When you're finished:
1. Ensure your code is clean and well-commented
2. Test all functionality works as expected
3. The calendar should be fully functional with real-time updates
4. Submit your `CalendarScreen.tsx` and any additional components you created

## Time Management Tips

**Phase 1 (45 min):** Basic calendar grid and month navigation
**Phase 2 (45 min):** Display events from API with proper colors  
**Phase 3 (45 min):** Event creation form and API integration
**Phase 4 (30 min):** Event editing/deletion for own events
**Phase 5 (30 min):** Real-time updates via socket events
**Phase 6 (15 min):** Polish, testing, and bug fixes

Focus on core functionality first, then add polish and enhancements.

Good luck! 🎯