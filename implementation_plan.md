# Implementation Plan - Commercial-Grade Real-Time Chat App ("Pulse Chat")

Building an enterprise-ready, WhatsApp-inspired real-time chat application with separate `/backend` and `/mobile` clean architecture codebases, comprehensive Prisma database schema, Socket.IO real-time engine, Cloudinary media pipeline, local SQLite + MMKV offline storage, and modern Reanimated UI components.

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

## User Review Required

> [!IMPORTANT]
> The backend relies on PostgreSQL, Redis, and Cloudinary credentials in `.env`. Mock environment fallbacks and Prisma SQLite/PG dev configs will be provided out of the box so the project can be run locally or migrated to external services effortlessly.

> [!NOTE]
> All UI components will use React Native Reanimated v3 animations, custom design tokens, and a clean modular structure supporting both Light & Dark modes seamlessly.

---

## Proposed Changes

### Backend (`/backend`)

Full Clean Architecture structure:
```
backend/
├── src/
│   ├── config/          # Database, Redis, Socket, Cloudinary, JWT config
│   ├── constants/       # Event names, HTTP status codes, error codes
│   ├── domain/          # Entities, Interfaces, Business logic
│   ├── dtos/            # Zod validation schemas & request/response DTOs
│   ├── repositories/    # Prisma DB repositories
│   ├── services/        # Auth, User, Chat, Group, Media, Notification services
│   ├── controllers/     # REST API route handlers
│   ├── middlewares/     # Auth, Zod validation, Error handling, Rate limit, Security
│   ├── sockets/         # Socket.IO handlers (chat, group, status, typing, events)
│   ├── routes/          # Express API route declarations
│   ├── utils/           # Encryption, JWT helpers, Logger, Cloudinary uploader
│   └── app.ts / server.ts
├── prisma/
│   └── schema.prisma    # Complete schema (Users, Chats, Groups, Messages, Devices, etc.)
├── package.json
├── tsconfig.json
├── .env.example
└── .eslintrc.json
```

#### Key Components:
1. **Prisma Schema (`prisma/schema.prisma`)**:
   - `User`: id, name, username, email, passwordHash, mobile, bio, avatar, status, lastSeen, isOnline, createdAt, updatedAt
   - `Session` & `Device`: Refresh tokens, FCM/APNs device tokens
   - `Chat`: 1-to-1 and Group chats
   - `Group` & `GroupMember`: role (ADMIN, MEMBER), mute, joinedAt
   - `Message`: text, type (TEXT, IMAGE, VIDEO, AUDIO, DOCUMENT), mediaUrl, status (SENDING, SENT, DELIVERED, SEEN, FAILED), replyToId, isEdited, isDeleted, reactions, pinned, starred
   - `Attachment`: file metadata, Cloudinary publicId & URL
   - `Notification` & `BlockedUser`
2. **Real-Time Gateway (`sockets/`)**:
   - Socket.IO handlers for all events: `connect`, `disconnect`, `typing`, `stop_typing`, `join_chat`, `leave_chat`, `join_group`, `leave_group`, `send_message`, `receive_message`, `message_delivered`, `message_seen`, `message_deleted`, `message_edited`, `user_online`, `user_offline`, `create_group`, `update_group`, `delete_group`, `notification`.
3. **Security & Validation**:
   - Zod schema validations for auth, messages, group management.
   - Rate limiting, Helmet HTTP headers, CORS, Bcrypt password hashing, JWT Access/Refresh tokens.

---

### Mobile Application (`/mobile`)

Clean Architecture React Native CLI + TypeScript application:
```
mobile/
├── assets/
│   ├── branding/        # Generated logos, icons, splash screens
│   └── illustrations/   # Generated empty state & auth illustrations
├── src/
│   ├── api/             # Axios API client, interceptors, endpoints
│   ├── components/      # Modular UI components (Avatar, MessageBubble, ChatInput, MediaViewer, etc.)
│   ├── config/          # App constants, design tokens, theme definitions
│   ├── hooks/           # Custom hooks (useSocket, useChat, useAudioRecorder, useTheme)
│   ├── navigation/      # React Navigation stacks & tab bar
│   ├── database/        # SQLite local cache & MMKV storage implementation
│   ├── screens/         # Auth, ChatList, Chat, Group, Profile, Settings, Media, Notifications, etc.
│   ├── services/        # Push notification service, Media upload service, SQLite service
│   ├── store/           # Zustand stores (useAuthStore, useChatStore, useThemeStore)
│   ├── types/           # TypeScript domain interfaces & API types
│   └── utils/           # Formatters, animations, sound utilities
├── App.tsx
├── package.json
├── tsconfig.json
└── index.js
```

#### Key Components:
1. **Design System & Theme (`src/config/theme.ts`)**:
   - Design tokens: Colors (Light/Dark), Typography, Spacing, Shadows, Border Radius, Glassmorphism.
2. **Local Storage (`src/database/`)**:
   - MMKV wrapper for rapid KV storage (JWT, Refresh Token, User preferences, Active theme).
   - SQLite manager for offline chat cache, recent conversations, draft messages, and local media index.
3. **State & React Query (`src/store/`)**:
   - Zustand stores managing global active state, real-time message stream, typing indicators, online statuses.
   - TanStack Query (React Query) for API caching and mutation hooks.
4. **UI Screens (`src/screens/`)**:
   - **Auth**: Onboarding, Login, Register, Forgot Password
   - **Main Chat**: Chat List (with unread badges & swipe actions), Direct Chat Screen (FlashList, typing indicator, message reactions, reply, edit, delete, star, pin, media attachment picker), Group Chat Screen & Settings (member management, admin actions, invite link)
   - **Profile & Settings**: User Profile Edit, Dark/Light Mode toggle, Notification Preferences, Blocked Users, Archived Chats
   - **Media & Extras**: Fullscreen Media Viewer, Search Screen, Notification Screen.

---

## Verification Plan

### Automated / Command Verification
1. **Backend Build & Type Checking**:
   - Run `npm run build` or `npx tsc --noEmit` in `/backend` to verify zero TypeScript errors.
   - Validate Prisma schema compilation with `npx prisma validate`.
2. **Mobile Build & Type Checking**:
   - Run `npx tsc --noEmit` in `/mobile` to ensure strict TypeScript compliance across all components, screens, and stores.

### Manual & Functional Verification
1. **Branding Verification**:
   - Inspect generated brand assets (App Logo, Adaptive Icons, Splash Screen, Avatars, Empty state graphics).
2. **Real-time Event Flow Verification**:
   - Validate Socket.IO event handler implementations against all 20 required events.
3. **UI / UX Verification**:
   - Validate Dark Mode and Light Mode theme toggle, Reanimated animated message bubbles, swipe actions, and FlashList messaging layouts.

==========================
PHASED DEVELOPMENT
==========================

Do NOT build everything at once.

Implement the project in multiple production-ready phases.

Phase 1
- Backend Foundation
- Authentication
- User Management
- Database
- Socket.IO Setup
- Theme System
- Navigation
- Branding

Phase 2
- One-to-One Chat
- Message Status
- Typing Indicator
- Last Seen
- Online Status
- Push Notifications

Phase 3
- Group Chat
- Media Upload
- Search
- Reply
- Forward
- Delete
- Edit
- Reactions

Phase 4
- Voice Messages
- File Sharing
- Media Viewer
- Chat Settings

Phase 5
- Voice Calls
- Video Calls
- Stories
- Channels
- Communities
- End-to-End Encryption

Do not proceed to the next phase until the previous phase is fully completed and verified.

==========================
MESSAGE ENCRYPTION
==========================

Although End-to-End Encryption will be implemented in a future phase,
design the database and architecture now so Signal Protocol can be integrated
without changing existing APIs.

Keep encryption logic completely isolated inside a dedicated service.

Never tightly couple message logic with encryption.


==========================
ADMIN PANEL
==========================

Create a separate web-based Admin Dashboard.

Tech Stack:

React
TypeScript
Vite
Material UI

Features:

Dashboard

User Management

Reports

Blocked Users

Analytics

Active Users

Reported Messages

Push Notification Sender

System Settings

Media Browser

Chat Statistics

Group Statistics

Logs

Audit Trail

Role Based Access


==========================
DEVOPS
==========================

Prepare the project for production deployment.

Include:

Docker

Docker Compose

Environment Config

GitHub Actions

Production Build Scripts

Nginx Configuration

PM2 Configuration

Logging

Error Monitoring Hooks

Health Check API

Graceful Shutdown

Security Headers

Backup Strategy

==========================
TESTING
==========================

Implement testing from the beginning.

Backend

Unit Tests

Integration Tests

API Tests

Socket Tests

Mobile

Component Tests

Navigation Tests

Store Tests

Utilities Tests

Do not leave testing until the end.


==========================
DOCUMENTATION
==========================

Generate complete documentation.

README

Installation Guide

API Documentation

Socket Event Documentation

Database Schema

Folder Structure

Architecture Diagram

Deployment Guide

Environment Variables

Contributing Guide


==========================
CODE QUALITY
==========================

Never generate quick prototype code.

Every module should follow SOLID principles.

Avoid duplicated code.

Avoid massive files.

Keep every service, component and hook modular.

Maximum recommended file size:

300-400 lines.

Split larger modules automatically.

Use reusable utilities wherever possible.

==========================
UI REQUIREMENTS
==========================

Do not copy WhatsApp UI.

Create a completely original premium interface inspired by modern applications.

Animations should feel smooth at 60 FPS.

Support tablets.

Support foldable devices.

Support landscape mode where appropriate.

Use modern glassmorphism only when beneficial.

Maintain consistent spacing and typography.

Every screen should have loading, empty, success and error states.

No placeholder UI anywhere.

IMPORTANT

Never generate placeholder implementations.

Never use mock APIs unless explicitly requested.

Every feature must be fully functional before marking it as completed.

If a feature depends on another unfinished feature,
complete the dependency first.

Do not leave TODOs.

Do not leave placeholders.

Do not skip implementations.

Do not generate fake success messages.

Build production-ready code only.