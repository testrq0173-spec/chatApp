# Implementation Plan - Commercial-Grade Real-Time Chat App ("Pulse Chat")

Building an enterprise-ready, WhatsApp-inspired real-time chat application with separate `/backend`, `/mobile`, and `/admin` clean architecture codebases, comprehensive Prisma database schema, Socket.IO real-time engine, Cloudinary media pipeline, local SQLite + MMKV offline storage, and modern Reanimated UI components.

---

## Phased Execution Roadmap

Development will proceed strictly phase-by-phase. Each phase must be fully implemented, tested, and verified before proceeding to the next.

```mermaid
graph TD
    P1[Phase 1: Foundation, Auth, DB, Socket.IO, Theme, Navigation, Branding] --> P2[Phase 2: One-to-One Chat, Status, Typing, Last Seen, Push Notifications]
    P2 --> P3[Phase 3: Group Chat, Media Upload, Search, Reply/Forward/Edit/Reactions]
    P3 --> P4[Phase 4: Voice Messages, File Sharing, Media Viewer, Chat Settings]
    P4 --> P5[Phase 5: Voice/Video Calls, Stories, Channels, Communities, E2EE]
```

---

## Brand Identity & Design System

- **App Name**: **Pulse Chat** ("Pulse")
- **Brand Story**: High-performance, low-latency messaging platform engineered for seamless connections, fluid UI interactions, and privacy-first communications.
- **Color Palette**:
  - Primary Accent: Electric Indigo (`#5865F2` / `#6366F1`)
  - Secondary Accent: Energetic Cyan (`#06B6D4`)
  - Dark Surface / Background: `#0B0F19` / `#111827` / `#1F2937`
  - Light Surface / Background: `#F8FAFC` / `#FFFFFF` / `#F1F5F9`
  - Status Indicators: Online (`#10B981`), Typing (`#3B82F6`), Unread (`#6366F1`), Error (`#EF4444`)
- **Asset Generation**:
  - Logo, App Icon (Adaptive Android + iOS), Splash Screen (Logo + Background), Launch Screen, Favicon, Notification Icon, App Banner, Default Avatars (User + Group), Empty State & Onboarding Illustrations, Auth Illustrations, Chat Placeholder Graphics.
  - Generated using `generate_image` tool and placed in `/mobile/assets/branding/` and `/mobile/assets/illustrations/`.

---

## Codebase Architecture & Components

### 1. Backend (`/backend`)
```
backend/
├── src/
│   ├── config/          # Database, Redis, Socket, Cloudinary, JWT config
│   ├── constants/       # Event names, HTTP status codes, error codes
│   ├── domain/          # Entities, Interfaces, Encryption abstraction
│   ├── dtos/            # Zod validation schemas & request/response DTOs
│   ├── repositories/    # Prisma DB repositories
│   ├── services/        # Auth, User, Chat, Group, Media, Notification, Encryption services
│   ├── controllers/     # REST API route handlers
│   ├── middlewares/     # Auth, Zod validation, Error handling, Rate limit, Security headers
│   ├── sockets/         # Socket.IO handlers (chat, group, status, typing, events)
│   ├── routes/          # Express API route declarations
│   ├── utils/           # Encryption, JWT helpers, Logger, Cloudinary uploader
│   └── app.ts / server.ts
├── tests/               # Unit, Integration, API, and Socket.IO tests
├── prisma/
│   └── schema.prisma    # Complete schema (Users, Chats, Groups, Messages, Devices, etc.)
├── Dockerfile
├── docker-compose.yml
├── package.json
└── tsconfig.json
```

### 2. Mobile Application (`/mobile`)
```
mobile/
├── assets/
│   ├── branding/        # Generated logos, icons, splash screens
│   └── illustrations/   # Generated empty state & auth illustrations
├── src/
│   ├── api/             # Axios API client, interceptors, endpoints
│   ├── components/      # Modular UI components (Avatar, MessageBubble, ChatInput, MediaViewer, etc.)
│   ├── config/          # App constants, design tokens, responsive layout helpers
│   ├── hooks/           # Custom hooks (useSocket, useChat, useAudioRecorder, useTheme)
│   ├── navigation/      # React Navigation stacks & tab bar
│   ├── database/        # SQLite local cache & MMKV storage implementation
│   ├── screens/         # Auth, ChatList, Chat, Group, Profile, Settings, Media, Notifications, etc.
│   ├── services/        # Push notification service, Media upload service, SQLite service
│   ├── store/           # Zustand stores (useAuthStore, useChatStore, useThemeStore)
│   ├── types/           # TypeScript domain interfaces & API types
│   └── utils/           # Formatters, Reanimated animations, Haptic feedback
├── tests/               # Component, Navigation, Store, and Utility tests
├── App.tsx
├── package.json
└── tsconfig.json
```

### 3. Web Admin Dashboard (`/admin`)
```
admin/
├── src/
│   ├── api/             # Admin REST API client
│   ├── components/      # Data tables, Charts, Stats cards, Audit logs
│   ├── pages/           # Dashboard, User Management, Reports, Analytics, Push Sender, Settings
│   ├── store/           # Admin Auth & UI stores
│   └── App.tsx
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## Detailed Phase Breakdown

### Phase 1: Foundation & Infrastructure
- [ ] Create `/backend`, `/mobile`, `/admin` monorepo directory structure.
- [ ] Backend setup: Express, Socket.IO, Prisma ORM schema, PostgreSQL & Redis configs, JWT auth, Zod validation, Bcrypt, rate limiting, helmet security headers.
- [ ] Database Schema: Users, Sessions, Devices, Chats, Groups, GroupMembers, Messages, Attachments, Notifications, BlockedUsers.
- [ ] Mobile setup: React Native TypeScript foundation, Theme tokens (Light/Dark mode), Navigation stack, MMKV storage, SQLite cache setup.
- [ ] Asset Generation: Produce all logos, icons, avatars, splash graphics, and illustrations using `generate_image`.
- [ ] Phase 1 Tests: Auth unit/integration tests, DB repository tests, Mobile navigation & store tests.

### Phase 2: Core One-to-One Messaging
- [ ] Socket.IO messaging gateway (connect, disconnect, join_chat, send_message, receive_message, message_delivered, message_seen, typing, stop_typing, user_online, user_offline).
- [ ] Direct Chat REST APIs & Socket event handlers.
- [ ] Mobile Chat Screen: Animated message bubbles (Reanimated v3), FlashList virtualization, typing indicator, online/last seen status.
- [ ] Push Notifications: FCM / APNs integration service on backend & mobile listener.
- [ ] Phase 2 Tests: Socket integration tests, message delivery pipeline tests, Chat screen component tests.

### Phase 3: Group Messaging & Rich Interactions
- [ ] Group Management APIs & Socket events (create_group, update_group, add_members, remove_members, promote_admin, demote_admin, leave_group, invite link).
- [ ] Cloudinary Media Upload pipeline (Multer + Cloudinary SDK).
- [ ] Rich Message Actions: Message Search, Reply-to, Forward, Edit, Delete (Me / Everyone), Emoji Reactions.
- [ ] Phase 3 Tests: Group permissions tests, media upload API tests, reaction & edit socket tests.

### Phase 4: Voice, Media & Customization
- [ ] Voice Messages (Audio recording & playback controls).
- [ ] File Sharing (PDF, Docs) & In-app Fullscreen Media Viewer.
- [ ] User Profile Settings, Blocked Users management, Chat Archiving.
- [ ] Web Admin Dashboard (`/admin`): Vite + React + TypeScript + MUI for user management, analytics, system settings, push sender, and audit logs.
- [ ] Phase 4 Tests: Voice message player tests, Admin dashboard API tests.

### Phase 5: Advanced Features & E2EE Architecture
- [ ] Signal Protocol E2EE service isolation layer (key exchange & payload encryption/decryption ready for zero-schema-breaking integration).
- [ ] Architecture extensions for Voice/Video Calls, Stories/Status, Channels, and Communities.
- [ ] DevOps & Deployment setup: Docker, Docker Compose, Nginx reverse proxy, PM2 configs, GitHub Actions workflows, Health Check endpoint, Graceful Shutdown logic.
- [ ] Complete Documentation: README, Installation Guide, API Specs, Socket Event Dictionary, Deployment & Backup Guide.

---

## Quality & Non-Functional Constraints
- **Strict Architecture**: Solid principles, modular service layers, max file length ~300-400 lines per module.
- **No Mocking / No TODOs**: Zero placeholder functions, zero fake success responses, zero mock endpoints. Every feature is fully operational.
- **Responsive & Responsive Native UI**: Support phones, tablets, foldables, and landscape orientations with fluid 60 FPS Reanimated motion.

---

## Verification Plan

### Automated Testing
- Backend unit, integration, API, and Socket tests via Jest/Supertest (`npm test` in `/backend`).
- Mobile component, navigation, store, and utility tests (`npm test` in `/mobile`).
- TypeScript compilation checks across all three projects (`tsc --noEmit`).

### Manual & Functional Verification
- Verify multi-tenant Socket.IO message routing and status transitions (Sending -> Sent -> Delivered -> Seen).
- Verify dark/light mode switches and responsive layouts on phone & tablet dimensions.
- Verify Admin Dashboard management features and real-time statistics.
