# Student Attendance Management System

## Overview
This is a full-stack student attendance management system built for an educational institution (Instituto Superior de Formación Docente). The application allows teachers and administrators to track student attendance across different programs, subjects, and divisions.

## Tech Stack
- **Frontend**: React with TypeScript, Vite, TailwindCSS, shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **Authentication**: JWT with bcrypt password hashing
- **File Upload**: Multer for student photos

## Project Structure
```
├── client/               # Frontend React application
│   ├── src/
│   │   ├── components/  # React components and UI library
│   │   ├── pages/       # Page components
│   │   ├── lib/         # Utilities and API client
│   │   └── hooks/       # Custom React hooks
├── server/              # Backend Express server
│   ├── index.ts        # Main server file with API routes
│   ├── db.ts           # Database connection
│   ├── audit.ts        # Audit logging utility
│   └── seed.ts         # Database seed script
├── shared/             # Shared code between frontend and backend
│   └── schema.ts       # Drizzle ORM schema definitions
└── uploads/            # User-uploaded files (student photos)
```

## Database Schema
The system includes the following main entities:
- **Programas**: Educational programs
- **Materias**: Subjects/courses
- **Divisiones**: Class divisions
- **Usuarios**: System users (teachers, administrators)
- **Estudiantes**: Students with photos and program assignments
- **Asistencia**: Attendance records
- **Logs Auditoria**: Audit trail for all system actions

## API Routes
All routes are prefixed with `/api` and require JWT authentication (except login):

### Authentication
- `POST /api/auth/login` - User login

### Programas (Programs)
- `GET /api/programas` - List all programs
- `POST /api/programas` - Create a new program
- `PUT /api/programas/:id` - Update a program
- `DELETE /api/programas/:id` - Delete a program

### Materias (Subjects)
- `GET /api/materias` - List subjects (supports filtering by programaId and anio)
- `POST /api/materias` - Create a new subject
- `DELETE /api/materias/:id` - Delete a subject

### Estudiantes (Students)
- `GET /api/estudiantes` - List students (supports filtering)
- `POST /api/estudiantes` - Create a student (with photo upload)
- `PUT /api/estudiantes/:id` - Update a student
- `DELETE /api/estudiantes/:id` - Delete a student

### Usuarios (Users)
- `GET /api/usuarios` - List all users
- `POST /api/usuarios` - Create a new user
- `DELETE /api/usuarios/:id` - Delete a user

### Asistencia (Attendance)
- `GET /api/asistencia` - List attendance records (supports filtering)
- `POST /api/asistencia` - Create attendance record

## Development Setup

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (automatically provided by Replit)
- `JWT_SECRET`: Secret key for JWT tokens (defaults to a development key)
- `NODE_ENV`: Set to "development" for dev mode, "production" for production

### Default Credentials
- **Username**: admin
- **Password**: admin123
- **Role**: superadmin

### Running the Application
The application runs both frontend and backend simultaneously:
- Backend server: http://localhost:3000
- Frontend dev server: http://0.0.0.0:5000 (proxies API requests to backend)

The `dev` workflow automatically starts both servers.

## Recent Changes (November 13, 2025)
- Imported GitHub project to Replit
- Created missing server infrastructure (server/index.ts, server/db.ts)
- Created shared database schema (shared/schema.ts)
- Configured Vite for Replit environment (proxy setup, host configuration, allowedHosts: true)
- Set up PostgreSQL database with Drizzle ORM
- Created development workflow to run both frontend and backend
- Seeded database with admin user for testing
- Configured deployment settings for autoscale deployment
- Fixed POST endpoint errors (programas, materias, estudiantes) with proper .returning() validation
- Fixed GET endpoint errors by adding || [] fallback for null results from Neon
- Updated HomePage to display real-time database statistics using useQuery hooks
- Fixed AttendancePage to properly pass query parameters (programaId, anio, division) as URL query strings
- Created idempotent seed endpoint at POST /api/seed-sample-data (superadmin only)
- Seed endpoint generates realistic Argentine educational data: 3 profesorados (Educación Primaria, Inicial, Lengua y Literatura), 24 materias, 120 estudiantes
- Fixed date comparison issues in HomePage metrics and asistencia filtering using date range queries
- Improved error handling across all API endpoints

## Deployment
The application is configured for autoscale deployment:
- Build command: `npm run build`
- Run command: `node dist/index.js`
- Production mode serves static frontend files from the Express server

## User Roles
- **superadmin**: Full system access
- **admin**: Administrative access
- **preceptor**: Teacher/instructor access
- **auditor**: Read-only access for auditing

## Features
- Student swipe card attendance tracking
- Manual attendance entry
- Student management with photo uploads
- Program and subject management
- User management with role-based access
- Audit logging for all actions
- Attendance reports and analytics
