Build a production-ready, commercial-grade real-time chat application similar to WhatsApp using React Native and Node.js.

This is NOT a demo project. The codebase should be clean, scalable, modular, and production-ready, following best practices and enterprise architecture.

==========================
TECH STACK
==========================

Mobile:
- React Native CLI
- TypeScript
- React Navigation
- Zustand
- React Query (TanStack Query)
- React Native MMKV
- SQLite (for chat cache)
- FlashList
- React Native Reanimated
- React Native Gesture Handler
- React Native Safe Area Context
- React Native Image Picker
- React Native Document Picker

Backend:
- Node.js
- Express.js
- Socket.IO
- Prisma ORM
- PostgreSQL
- Redis
- JWT Authentication
- Bcrypt
- Multer

Storage:
- Cloudinary
(NOT AWS S3)

Push Notifications:
- Firebase Cloud Messaging (Android)
- Apple Push Notification Service (iOS)

==========================
PROJECT STRUCTURE
==========================

Create two separate projects:

/mobile
/backend

Everything should be fully modular.

==========================
AUTHENTICATION
==========================

Implement authentication using JWT.

Features:

- Register
- Login
- Refresh Token
- Logout
- Change Password
- Forgot Password
- Update Profile
- Upload Profile Picture
- Online Status
- Last Seen

==========================
USER PROFILE
==========================

Each user should have:

- Name
- Username
- Email
- Mobile Number
- Bio
- Profile Picture
- Last Seen
- Online Status
- Created At
- Updated At

==========================
ONE TO ONE CHAT
==========================

Implement complete real-time messaging.

Features:

- Text Messages
- Image Messages
- Video Messages
- Voice Messages
- File Sharing
- Reply
- Forward
- Edit Message
- Delete for Me
- Delete for Everyone
- Copy Message
- Search Messages
- Star Message
- Pin Message
- Emoji Reactions

Message Status:

- Sending
- Sent
- Delivered
- Seen
- Failed

==========================
GROUP CHAT
==========================

Implement WhatsApp-like group functionality.

Features:

- Create Group
- Update Group
- Delete Group
- Group Image
- Group Description
- Add Members
- Remove Members
- Promote Admin
- Demote Admin
- Leave Group
- Join via Invite Link
- Group Settings
- Mute Group
- Mention Members

==========================
REAL TIME FEATURES
==========================

Implement Socket.IO events for:

connect
disconnect
typing
stop_typing
join_chat
leave_chat
join_group
leave_group
send_message
receive_message
message_delivered
message_seen
message_deleted
message_edited
user_online
user_offline
create_group
update_group
delete_group
notification

==========================
MEDIA
==========================

Use Cloudinary for media storage.

Upload:

Images

Videos

Voice Notes

PDF

Documents

Profile Pictures

Store ONLY Cloudinary URLs inside PostgreSQL.

==========================
DATABASE
==========================

Create proper Prisma schema.

Tables:

Users
Chats
Groups
GroupMembers
Messages
Attachments
Notifications
BlockedUsers
Sessions
Devices

Include proper foreign keys, indexes, cascade rules and relationships.

==========================
API
==========================

Create REST APIs for every feature.

Use proper:

Controllers
Routes
Services
Repositories
DTOs
Middlewares
Validation

==========================
VALIDATION
==========================

Use Zod or Joi validation.

Never trust client-side input.

==========================
SECURITY
==========================

Implement:

JWT Authentication

Refresh Tokens

Password Hashing

Rate Limiting

Helmet

CORS

Input Validation

Request Sanitization

File Validation

==========================
CHAT UI
==========================

Create modern WhatsApp-inspired UI.

Include:

Chat List

Chat Screen

Group Screen

Profile Screen

Settings

Media Viewer

Search

Notification Screen

Archive Chats

Blocked Users

Dark Mode

Light Mode

Typing Indicator

Unread Badge

Swipe Actions

Long Press Menu

==========================
LOCAL STORAGE
==========================

Use MMKV for:

JWT

Refresh Token

Settings

Theme

Use SQLite for:

Chat Cache

Recent Chats

Downloaded Media

Draft Messages

==========================
STATE MANAGEMENT
==========================

Use:

Zustand

React Query

Do NOT use Redux.

==========================
NOTIFICATIONS
==========================

Implement push notifications.

Android:

Firebase Cloud Messaging

iOS:

Apple Push Notification Service

==========================
PERFORMANCE
==========================

Optimize everything.

Use:

Pagination

Infinite Scroll

Lazy Loading

Image Compression

Memoization

Debouncing

Virtualized Lists

FlashList

==========================
ARCHITECTURE
==========================

Follow Clean Architecture.

Separate:

Presentation Layer

Application Layer

Domain Layer

Infrastructure Layer

Use Dependency Injection wherever appropriate.

==========================
CODE QUALITY
==========================

Use:

TypeScript everywhere

ESLint

Prettier

Strict typing

Reusable Components

Reusable Hooks

Reusable Services

No duplicated code.

==========================
FUTURE READY
==========================

Keep architecture extensible for future implementation of:

Voice Calling

Video Calling

Status / Stories

Channels

Communities

Broadcast

End-to-End Encryption (Signal Protocol)

AI Chat Assistant

Message Translation

Scheduled Messages

==========================
BRANDING & DESIGN
==========================

You are responsible for creating the complete branding for this application.

Do NOT use placeholder assets.

Design everything from scratch with a premium, modern, minimal and professional look.

Generate the following:

• App Name
• Brand Identity
• Brand Story
• Logo
• App Icon (Android Adaptive Icon + iOS App Icon)
• Splash Screen Logo
• Splash Screen Background
• Launch Screen
• Favicon
• Notification Icon
• App Banner
• Default User Avatar
• Default Group Avatar
• Empty State Illustrations
• Onboarding Illustrations
• Authentication Illustrations
• Chat Placeholder Graphics
• Loading Animations
• App Color Palette
• Typography System
• Icon System
• Design Tokens
• Spacing System
• Border Radius System
• Shadows
• Glassmorphism effects where appropriate
• Light Theme
• Dark Theme

The application should have its own unique identity.

Do NOT copy WhatsApp, Telegram, Signal, Discord or any other existing application's logo or branding.

Take inspiration from modern messaging applications but create an original and premium brand.

The UI should feel like a premium product designed by a professional product design team.

==========================
UI/UX REQUIREMENTS
==========================

Design every screen before implementation.

Every screen should include:

• Beautiful spacing
• Smooth animations
• Premium cards
• Modern buttons
• Professional typography
• Consistent iconography
• Responsive layouts
• Native feeling interactions
• Accessibility support
• Haptic feedback where appropriate
• Skeleton loaders
• Empty states
• Error states
• Success states

Animations should use React Native Reanimated.

Avoid generic templates.

The final application should look polished enough to be published on the Google Play Store and Apple App Store without requiring a UI redesign.

==========================
IMPORTANT
==========================

You have complete creative freedom to design the branding and assets.

Generate all icons, logos, splash screens, illustrations, and visual assets yourself.

Do not leave placeholders such as:

- logo.png
- splash.png
- icon.png
- avatar.png
- image coming soon
- TODO

Everything should be fully designed and production-ready.

==========================
FINAL REQUIREMENT
==========================

This should be a production-ready foundation similar to WhatsApp, not a tutorial project.

Generate a scalable codebase with proper folder structure, documentation, environment configuration, Prisma schema, API structure, Socket.IO implementation, React Native screens, reusable components, and clean architecture so future features can be added without major refactoring.

