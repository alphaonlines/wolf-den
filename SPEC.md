# Wolf Den - Discord/Slack Alternative

## Project Overview

**Project Name:** Wolf Den  
**Type:** Real-time team communication platform  
**Core Functionality:** A self-hosted chat application with servers, channels, direct messages, and video conferencing capabilities - A pack communication platform  
**Target Users:** Small to medium teams (20-100 users)  

---

## Technical Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes + Express (for WebSocket) |
| Database | PostgreSQL with Prisma ORM |
| Real-time | Socket.io |
| Video/Audio | LiveKit (self-hosted via Docker) |
| Auth | JWT + bcrypt |
| File Storage | Local filesystem |

---

## UI/UX Specification

### Color Palette

- **Background Dark:** `#1a1b1e` (main app background)
- **Background Secondary:** `#2b2d31` (sidebar, panels)
- **Background Tertiary:** `#313338` (chat area)
- **Primary:** `#5865F2` (buttons, links, accents)
- **Primary Hover:** `#4752c4`
- **Success:** `#23a559` (online status, success states)
- **Warning:** `#f0b232` (warnings, idle status)
- **Danger:** `#da373c` (errors, destructive actions)
- **Text Primary:** `#f2f3f5`
- **Text Secondary:** `#b5bac1`
- **Text Muted:** `#949ba4`
- **Border:** `#3f4147`

### Typography

- **Font Family:** `"Geist", "Inter", system-ui, sans-serif`
- **Headings:** 
  - H1: 24px, font-weight 700
  - H2: 20px, font-weight 600
  - H3: 16px, font-weight 600
- **Body:** 14px, font-weight 400, line-height 1.5
- **Small:** 12px, font-weight 400

### Layout Structure

```
+------------------+--------------------------------+
|    Servers       |        Channel List           |
|    Sidebar       |        (240px)                |
|    (72px)        +--------------------------------+
|                  |                                |
|                  |        Chat Messages          |
|                  |        (main area)            |
|                  |                                |
|                  +--------------------------------+
|                  |        Message Input          |
+------------------+--------------------------------+
```

### Responsive Breakpoints

- **Desktop:** 1200px+ (full layout)
- **Tablet:** 768px-1199px (collapsible sidebar)
- **Mobile:** <768px (bottom navigation, stacked views)

### Components

1. **Server Sidebar** (72px wide)
   - Server icons in circles
   - Hover: white circle background
   - Active: accent bar on left

2. **Channel List** (240px wide)
   - Server name at top
   - Channel categories (collapsible)
   - Channel items with # icon
   - User list (optional, collapsible)

3. **Chat Area**
   - Message bubbles with avatar, username, timestamp
   - Message grouping (same user, within 5min)
   - Hover actions: react, reply, more
   - Message input with emoji, attachment buttons

4. **Video Call Panel**
   - Grid layout for participants
   - Control bar: mute, video, screen share, leave
   - Participant count badge

---

## Functionality Specification

### Phase 1 - Core (Must Have)

1. **Authentication**
   - User registration (username, email, password)
   - Login with JWT tokens
   - Logout functionality
   - Session persistence

2. **Servers**
   - Create new server
   - Join server via invite link
   - Server settings (name, icon)
   - Leave server

3. **Channels**
   - Create text/voice channels
   - Channel categories
   - Edit/delete channels
   - Channel permissions

4. **Messaging**
   - Send text messages
   - Real-time message delivery via WebSocket
   - Message history (scrollable)
   - Timestamps
   - Delete own messages

5. **Direct Messages**
   - 1:1 DMs
   - Group DMs (up to 10 people)

### Phase 2 - Enhanced (Should Have)

6. **User Presence**
   - Online/Offline status
   - Last seen

7. **Reactions**
   - Add/remove reactions to messages

8. **File Sharing**
   - Upload images/files
   - File preview

9. **User Settings**
   - Change username/avatar
   - Notification preferences

### Phase 3 - Video (Nice to Have)

10. **Voice Channels**
    - Join voice channel
    - See who's in voice
    - Mute/unmute

11. **Video Calls**
    - Start video call in channel/DM
    - Screen sharing
    - Grid layout

---

## Database Schema

### Users
- id, username, email, password_hash, avatar_url, created_at

### Servers
- id, name, icon_url, owner_id, invite_code, created_at

### Members
- id, server_id, user_id, role (owner/admin/member), joined_at

### Channels
- id, server_id, name, type (text/voice), category_id, position, created_at

### Messages
- id, channel_id, user_id, content, created_at

### Reactions
- id, message_id, user_id, emoji

### DirectMessages
- id, created_at

### DMParticipants
- id, dm_id, user_id

---

## API Endpoints

### Auth
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`

### Servers
- GET `/api/servers` (user's servers)
- POST `/api/servers`
- GET `/api/servers/:id`
- DELETE `/api/servers/:id`
- POST `/api/servers/:id/join`

### Channels
- GET `/api/servers/:serverId/channels`
- POST `/api/servers/:serverId/channels`
- DELETE `/api/channels/:id`

### Messages
- GET `/api/channels/:channelId/messages`
- POST `/api/channels/:channelId/messages`
- DELETE `/api/messages/:id`

### WebSocket Events
- `message:send` - Send message
- `message:new` - Receive message
- `message:delete` - Delete message
- `typing:start` / `typing:stop`
- `user:join` / `user:leave` - Channel presence
- `call:join` / `call:leave` - Video calls

---

## Acceptance Criteria

1. ✅ User can register and login
2. ✅ User can create and join servers
3. ✅ User can create, edit, delete channels
4. ✅ Messages appear in real-time without refresh
5. ✅ User can send DMs
6. ✅ Video calls work with multiple participants
7. ✅ UI matches specified color scheme
8. ✅ App loads in <3 seconds
9. ✅ Works on Chrome, Firefox, Safari

---

## File Structure

```
team-chat/
├── apps/
│   ├── web/                 # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/        # App router pages
│   │   │   ├── components/ # React components
│   │   │   ├── lib/        # Utilities
│   │   │   ├── hooks/      # Custom hooks
│   │   │   └── types/      # TypeScript types
│   │   ├── prisma/         # Database schema
│   │   └── package.json
│   └── socket/              # WebSocket server
│       ├── src/
│       │   └── index.ts
│       └── package.json
├── packages/
│   └── shared/              # Shared types
├── docker-compose.yml       # PostgreSQL, Redis, LiveKit
└── package.json             # Root workspace
```
