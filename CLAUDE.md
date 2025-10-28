# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Next.js 14 (App Router) based afterschool education management system with Redis-only data persistence. A multi-role system managing parents, students, teachers, courses, and enrollments.

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, SweetAlert2
- **Data Storage**: Redis (ioredis) - **PRIMARY DATA STORE**
- **Authentication**: Cookie-based sessions (stored in Redis with 24h TTL)
- **Database**: PostgreSQL schema exists in `prisma/schema.prisma` but **NOT CURRENTLY USED**

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (localhost:3000)
npm run dev

# Build for production
npm run build

# Run production server
npm start

# Lint code
npm run lint

# Seed initial data (creates admin, teacher1, parent1 accounts)
npx ts-node scripts/seed.ts

# Clean all data except admin account
# POST to http://localhost:3000/api/admin/clean-data
```

## Environment Configuration

Create a `.env` file based on `.env.example`:

```env
# Redis Configuration (REQUIRED)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=
REDIS_DB=0

# PostgreSQL Configuration (NOT USED - for future migration)
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=todolist
DATABASE_USER=your_username
DATABASE_PASSWORD=your_password
```

**Important**: Only Redis configuration is required. PostgreSQL settings are ignored in the current implementation.

## Architecture

### Data Flow

1. **Client** (React components in `app/`, `dashboard/`, `login/`, etc.)
2. **API Routes** (`app/api/**/route.ts`)
3. **Data Models** (`lib/*Model.ts`)
4. **Redis** (ioredis singleton)

### Role-Based Access Control

Three user roles with distinct permissions:

- **Admin**: Full access (user approval, user management, parent management, teachers, courses, enrollments, todos)
- **Teacher**: Course management, enrollment approval, own todos
- **Parent**: Enrollment creation for own children, own todos (automatically linked to parent record via username)

Permission enforcement happens at:
1. API route level (session validation)
2. UI level (tab visibility based on `user.permissions`)

### Redis Data Structure

**Authentication & Sessions:**
- `auth:users` (Hash): All user accounts `{ username: JSON<User> }`
- `session:{sessionId}` (String): Session data (24h TTL) → username

**Parent & Student System:**
- `afterschool:parents` (Set): All parent IDs
- `afterschool:parent:{parentId}` (String): JSON<Parent> with `username` field linking to auth
- `afterschool:parent:{parentId}:students` (Set): Student IDs belonging to this parent
- `afterschool:student:{studentId}` (String): JSON<Student>
- `afterschool:students` (Set): All student IDs (global index)

**Teachers & Courses:**
- `afterschool:teachers` (Set): All teacher IDs
- `afterschool:teacher:{teacherId}` (String): JSON<Teacher>
- `afterschool:courses` (Set): All course IDs
- `afterschool:course:{courseId}` (String): JSON<Course>

**Enrollments:**
- `afterschool:enrollments` (Set): All enrollment IDs
- `afterschool:enrollment:{enrollmentId}` (String): JSON<Enrollment>

**Todos:**
- `todos:user:{username}` (Set): Todo IDs for specific user
- `todo:{todoId}` (String): JSON<Todo>

### Key Components

**Data Models (`lib/`):**
- `redis.ts`: Singleton Redis client with retry strategy (max 3 retries, exponential backoff up to 3s)
- `authModel.ts`: User authentication, session management, role/permission management
- `parentModel.ts`: Parent and student CRUD operations
- `teacherModel.ts`: Teacher CRUD operations
- `courseModel.ts`: Course CRUD operations
- `enrollmentModel.ts`: Enrollment CRUD with status management (pending/approved/rejected/cancelled)
- `todoModel.ts`: Todo CRUD operations per user
- `prisma.ts`: Prisma client (NOT USED - exists for potential future migration)

**API Routes (`app/api/`):**
- `auth/*`: Login, logout, register, me (session info)
- `users/*`: User management, approval workflow
- `parents/*`: Parent and student management
- `teachers/*`: Teacher management
- `courses/*`: Course management
- `enrollments/*`: Enrollment creation and approval
- `todos/*`: Todo CRUD operations

**Type Definitions (`types/`):**
- `afterschool.ts`: All domain types (Parent, Student, Teacher, Course, Enrollment)
- `todo.ts`: Todo-related types

### State Management

Client-side state managed with React `useState`. No external state management library. Data fetched on mount and updated after mutations via API calls.

## Important Implementation Details

### Parent-User Linking

Parents are automatically linked to user accounts via the `username` field:

1. User registers with role "parent" → pending approval
2. Admin approves → user can log in
3. Parent user creates parent record via "학부모 등록" → `username` field set automatically
4. System filters enrollments by parent's `username` for permission checks

See `lib/parentModel.ts:70-78` for the linking logic in `createParent()`.

### Session Management

- Sessions stored in Redis with key `session:{sessionId}`
- 24-hour TTL (86400 seconds)
- Session ID format: `{timestamp}-{random}`
- Session validation required for all protected routes

### Date Handling

- Dates stored as ISO strings in Redis
- Converted to `Date` objects in model layer (e.g., `getAllParents`, `getParentById`)
- Always set `updatedAt: new Date()` when updating entities

### API Response Format

All API routes return consistent structure:

```typescript
{
  success: boolean
  data?: T | T[]
  error?: string
}
```

### User Roles and Default Permissions

Defined in `lib/authModel.ts:227-238`:

- `admin`: All tabs including user-approval, user-management
- `teacher`: main, todo, courses, enrollments
- `parent`: main, todo, enrollments (only for own children)

### Enrollment Status Flow

1. Parent creates enrollment → `status: 'pending'`
2. Admin/Teacher approves → `status: 'approved'`
3. Admin/Teacher rejects → `status: 'rejected'`
4. Parent cancels → `status: 'cancelled'`

### Todo Priority Levels

Validated at type level: `'low' | 'medium' | 'high'` (default: `'medium'`)

## Common Patterns

### Adding New API Endpoints

1. Create route handler in `app/api/{resource}/route.ts`
2. Import functions from corresponding model in `lib/{resource}Model.ts`
3. Validate session using `validateSession(sessionId)`
4. Use try-catch with consistent error response format
5. Return `{ success, data, error }` structure

### Adding New Data Models

1. Define TypeScript interfaces in `types/`
2. Create model file in `lib/` with CRUD functions
3. Use Redis Sets for indexes and Strings for JSON storage
4. Convert date strings to `Date` objects when retrieving
5. Update related API routes

### Role-Based UI Rendering

1. Check `user.permissions` array from session
2. Conditionally render tabs/components based on permissions
3. Always validate permissions on API side as well (never trust client)

## Migration Notes

### Current State: Redis-Only

All data persistence uses Redis. The `prisma/` directory contains a PostgreSQL schema but:
- `lib/prisma.ts` is not imported or used anywhere
- All models use `lib/redis.ts` for data access
- No Prisma migrations have been run

### Future PostgreSQL Migration

If migrating to PostgreSQL:
1. Update all `lib/*Model.ts` files to use Prisma Client instead of Redis
2. Run `npx prisma migrate dev` to create database schema
3. Update `lib/authModel.ts` session storage (could keep sessions in Redis)
4. Rewrite seed script to use Prisma
5. Update environment variables to use `DATABASE_URL`
6. Consider keeping Redis for caching layer

## Initial Accounts

Created by `scripts/seed.ts`:

- **admin** / admin123 (role: admin, status: approved)
- **teacher1** / teacher123 (role: teacher, status: approved)
- **parent1** / parent123 (role: parent, status: approved)

⚠️ Change admin password after first login.

## Design System

- Role-based theme colors: Admin (blue), Teacher (navy), Parent (green)
- SVG icons (Heroicons style)
- Responsive design (mobile/tablet/desktop)
- Hierarchical sidebar menu with category grouping
