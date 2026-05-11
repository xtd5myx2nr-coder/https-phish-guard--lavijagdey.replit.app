# 🎓 EduERP — Enhanced College Management System v2.0

A full-stack, production-grade College ERP built with the MERN stack (React + Vite, Node.js, Express, MongoDB), featuring real-time capabilities, role-based dashboards, and modern UI.

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Environment Setup

Create `server/.env`:
```env
CONNECTION_URL=mongodb://localhost:27017/college-erp-v2
JWT_SECRET=your_super_secret_key_here
PORT=5001
```

### 3. Seed the Database

```bash
cd server
npm run seed          # seed all data
# or
npm run seed:drop     # fresh wipe + seed
```

### 4. Run

```bash
# Terminal 1 — Server
cd server && npm run dev

# Terminal 2 — Client
cd client && npm run dev
```

Open → http://localhost:5173

---

## 🔑 Demo Credentials

| Role    | Username     | Password   |
|---------|--------------|------------|
| Admin   | `ADMDUMMY`   | `admin123` |
| Faculty | `FAC2024CS000` | `<dob>`  |
| Student | `STU2024CS000` | `<dob>`  |

> Password for seeded faculty/students = DOB formatted as `DD-MM-YYYY`

---

## 👥 Roles & Features

### 🛡️ Admin
- Dashboard with analytics charts (Recharts)
- Manage Students, Faculty, Departments, Subjects
- Create notices/announcements with role targeting
- Timetable management (inline editing)
- Real-time notifications via Socket.io

### 👨‍🏫 Faculty
- Dashboard with class analytics
- Mark attendance (select present/absent per student)
- Upload marks & create test records
- Upload study materials (PDF/PPT/Video links)
- Create and manage assignments with due dates
- Real-time chat (Socket.io)

### 🎓 Student
- Dashboard with attendance gauge + recent notices
- View attendance per subject with status indicators
- View results with grade calculation
- Submit assignments (link-based)
- Browse & bookmark study materials and notices
- Timetable view
- Real-time chat

---

## 🏗️ Architecture

```
College-Erp-Enhanced/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── pages/           # Role-separated page components
│   │   │   ├── admin/       # Admin pages
│   │   │   ├── faculty/     # Faculty pages
│   │   │   ├── student/     # Student pages
│   │   │   ├── shared/      # Chat, Profile, Timetable
│   │   │   └── auth/        # Login pages
│   │   ├── components/
│   │   │   ├── layout/      # Sidebar, DashboardLayout
│   │   │   └── shared/      # StatCard, Spinner, NotificationBell
│   │   ├── redux/           # Store, reducers, actions
│   │   └── utils/           # API instance, socket
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                  # Express + Socket.io backend
    ├── controller/          # Business logic
    ├── models/              # Mongoose schemas
    ├── routes/              # API routes
    ├── middleware/          # JWT auth
    └── seed.js              # Database seeder
```

---

## 🔌 API Endpoints

| Prefix              | Description                    |
|---------------------|--------------------------------|
| `POST /api/admin/login`    | Admin login                |
| `POST /api/faculty/login`  | Faculty login              |
| `POST /api/student/login`  | Student login              |
| `GET  /api/admin/analytics`| System analytics           |
| `POST /api/faculty/markattendance` | Mark attendance   |
| `POST /api/faculty/uploadmarks`    | Upload test marks |
| `POST /api/faculty/uploadmaterial` | Post study material |
| `POST /api/faculty/createassignment` | Create assignment |
| `POST /api/student/attendance`     | Get student attendance |
| `POST /api/student/testresult`     | Get student results    |
| `POST /api/student/bookmark`       | Bookmark an item       |
| `GET  /api/chat/history/:room`     | Chat history           |
| `POST /api/timetable/save`         | Save timetable         |
| `GET  /api/notification/`          | Get notifications      |

---

## 🎨 Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, Vite 5, Tailwind CSS 3, Framer Motion |
| Charts     | Recharts                                        |
| State      | Redux + Redux Thunk                             |
| Real-time  | Socket.io (client + server)                     |
| Backend    | Node.js, Express 4                              |
| Database   | MongoDB, Mongoose 7                             |
| Auth       | JWT (jsonwebtoken)                              |
| Passwords  | bcryptjs                                        |

---

## 📡 Real-time Events (Socket.io)

| Event              | Direction         | Description                   |
|--------------------|-------------------|-------------------------------|
| `joinRoom`         | Client → Server   | Join a chat room              |
| `sendMessage`      | Client → Server   | Send a chat message           |
| `receiveMessage`   | Server → Client   | Receive a chat message        |
| `newNotification`  | Server → Client   | Push a new notification       |
| `attendanceUpdated`| Server → Client   | Notify attendance update      |
