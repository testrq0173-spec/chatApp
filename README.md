# ⚡ Pulse Chat — Commercial-Grade Real-Time Messaging Platform

Pulse Chat is an enterprise-ready, high-performance real-time messaging application inspired by modern messaging standards. It comprises three modular codebases: `/backend` (Express / Socket.IO / Prisma), `/mobile` (Expo SDK 54 / React Native / Reanimated v4), and `/admin` (Vite / React / Material UI).

---

## 🏗 Tech Stack Overview

| Component | Technologies & Tools |
| :--- | :--- |
| **Mobile App (`/mobile`)** | **Expo SDK 54**, React 19, React Native 0.81, React Navigation v7, Reanimated v4, Zustand, TanStack Query |
| **Backend Server (`/backend`)** | Node.js, Express, Socket.IO, Prisma ORM, PostgreSQL, Redis, JWT Authentication, Zod, Cloudinary |
| **Admin Dashboard (`/admin`)** | React 18, TypeScript, Vite, Material UI v6, Axios |
| **DevOps & DB** | Docker Compose, PostgreSQL (Port 5433), Redis, Nginx Reverse Proxy |

---

## 📁 Repository Structure

```
chatApp/
├── backend/                  # REST API & Socket.IO Gateway
│   ├── src/
│   │   ├── controllers/      # Auth, Chat, Group, User handlers
│   │   ├── middlewares/      # Auth, Validation, Error Handling
│   │   ├── repositories/     # Prisma DB Repositories
│   │   ├── routes/           # Express REST endpoints
│   │   ├── sockets/          # Socket.IO Real-time Events Gateway
│   │   └── server.ts         # Server Entry Point
│   ├── prisma/               # schema.prisma Database Models
│   └── docker-compose.yml    # PostgreSQL & Redis services
├── mobile/                   # Expo Mobile Application
│   ├── assets/               # App Logos, Avatars, Branding
│   ├── src/
│   │   ├── components/       # MessageBubble, ChatInput, Avatar, VoiceNotePlayer
│   │   ├── navigation/       # React Navigation RootNavigator
│   │   ├── screens/          # Onboarding, Login, Register, Home, Chat, CreateGroup
│   │   └── store/            # Zustand Auth & Theme Stores
│   ├── app.json              # Expo Configuration
│   └── App.tsx               # App Root Component
├── admin/                    # Admin Control Dashboard (Vite + MUI)
└── README.md
```

---

## 🛠 Prerequisites

Before starting, ensure you have installed:
1. **Node.js**: v18.0.0 or later (`node -v`)
2. **npm**: v9.0.0 or later (`npm -v`)
3. **Docker Desktop**: (Optional, recommended for PostgreSQL & Redis)
4. **Expo Go App**: Installed on your physical Android/iOS phone (from Play Store / App Store)

---

## 🚀 Step-by-Step Installation & Quick Start

### 1️⃣ Start Database (PostgreSQL)

Navigate to the backend directory and start PostgreSQL via Docker:

```bash
cd backend
docker compose up -d postgres
```

> *Note: PostgreSQL runs on host port **5433** to prevent port conflicts with local PostgreSQL installations.*

---

### 2️⃣ Start Backend API & Socket Server

In the `backend` directory:

```bash
# 1. Install dependencies
npm install

# 2. Push database schema to PostgreSQL
npx prisma db push

# 3. Start development server
npm run dev
```

Server will run at: `http://localhost:5000`

---

### 3️⃣ Start Mobile Application (Expo SDK 54)

Open a new terminal window and navigate to `mobile`:

```bash
cd mobile

# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Start Expo Development Server
npx expo start
```

#### Running the Mobile App:
- **Physical Phone**: Scan the displayed QR Code using **Expo Go**.
- **Android Emulator**: Press **`a`** in the terminal.
- **Web Browser**: Press **`w`** in the terminal.
- **iOS Simulator**: Press **`i`** in the terminal (macOS only).

---

### 4️⃣ Start Web Admin Dashboard

Open another terminal window and navigate to `admin`:

```bash
cd admin

# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
```

Access Admin Panel at: `http://localhost:5173`

---

## 🔌 Socket.IO Real-Time Event Reference

The platform features 20 supported real-time events out of the box:

- **Connection**: `connect`, `disconnect`, `user_online`, `user_offline`
- **Typing**: `typing`, `stop_typing`
- **Messaging**: `send_message`, `receive_message`, `message_delivered`, `message_seen`, `message_edited`, `message_deleted`
- **Group Management**: `join_group`, `leave_group`, `create_group`, `update_group`, `delete_group`
- **Notifications**: `notification`

---

## 💡 Troubleshooting & Environment Tips

### 📱 Connecting Mobile App to Backend Server
By default, `mobile/.env` is set up for local testing:
- **Android Emulator**: Set `API_BASE_URL=http://10.0.2.2:5000` (points to host machine).
- **Physical Device (Expo Go)**: Set `API_BASE_URL=http://<YOUR_LOCAL_IP>:5000` (e.g., `http://192.168.1.50:5000`).

### 🧹 Clearing Expo Bundler Cache
If Metro bundler encounters cache issues:
```bash
cd mobile
npx expo start -c
```

### 🗄 Prisma Database Connection Issue
If `npm run dev` in backend shows authentication error:
Ensure the container is active on port `5433` by running `docker ps` and check `backend/.env`:
`DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5433/pulse_chat?schema=public`

---

## 📄 License

This project is licensed under the MIT License - feel free to use it for personal or enterprise projects.
