# AGENTS.md

High-signal guidance for OpenCode sessions working in this repository.

## Repository structure

Monorepo with two independent packages:
- `backend/` - Express + TypeScript + Prisma (port 3010)
- `frontend/` - Create React App + TypeScript (port 3000)

Root `package.json` defines Prisma schema location and shared dev dependencies (Jest, TypeScript).

## Setup prerequisites

**Critical order**: Docker → Prisma migrations → build → start

1. Start PostgreSQL:
   ```
   docker-compose up -d
   ```
   DB connection details from `.env` (already configured, do not modify):
   - User: `LTIdbUser`
   - Password: `D1ymf8wyQEGthFR1E9xhCq`
   - Database: `LTIdb`
   - Port: 5432

2. Apply Prisma migrations (from `backend/` directory):
   ```
   npx prisma migrate dev
   ```

3. Install dependencies:
   ```
   cd backend && npm install
   cd ../frontend && npm install
   ```

4. Build before starting:
   ```
   cd backend && npm run build
   cd ../frontend && npm run build
   ```

## Development commands

### Backend (`backend/` directory)

- **Dev server** (with hot reload): `npm run dev`
- **Production build**: `npm run build` (outputs to `dist/`)
- **Start built server**: `npm start` (runs `dist/index.js`)
- **Run tests**: `npm test` (Jest with ts-jest)
- **Regenerate Prisma client**: `npm run prisma:generate`

### Frontend (`frontend/` directory)

- **Dev server**: `npm start`
- **Production build**: `npm run build`
- **Run tests**: `npm test` (custom Jest config at `jest.config.js` - NOT react-scripts test)

## Architecture notes

### Backend structure (domain-driven)

- `src/index.ts` - Express app entrypoint, middleware setup
- `src/application/` - Application services (file uploads, validation)
- `src/domain/` - Business logic and domain models
- `src/presentation/` - Controllers/handlers
- `src/routes/` - API route definitions
- `src/tests/` - Test files (`*.tests.ts` pattern)

**Prisma integration**: PrismaClient is attached to Express `req.prisma` via middleware (see `src/index.ts:28-31`).

### Backend configuration

- **TypeScript**: Compiles to ES5 CommonJS (`tsconfig.json`)
- **Jest**: Node environment, ts-jest preset (`jest.config.js`)
- **ESLint**: Prettier integration only (`.eslintrc.js`)
- **CORS**: Hardcoded to `http://localhost:3000` (`src/index.ts:34-37`)

### Prisma schema location

Prisma schema is at `backend/prisma/schema.prisma` but referenced in root `package.json` (`prisma.schema` field). Run Prisma commands from `backend/` directory.

**Models**: Candidate, Education, WorkExperience, Resume (relational, see schema for details).

## API example

Primary endpoint: `POST http://localhost:3010/candidates`

Payload includes nested `educations`, `workExperiences`, and `cv` objects (see README for full example).

## Common gotchas

- **DATABASE_URL**: Defined in root `.env` with variable interpolation. If Prisma connection fails, replace with hardcoded URL directly in `schema.prisma` (see README line 109).
- **Build before start**: `npm start` runs pre-built `dist/index.js`. Always run `npm run build` first or use `npm run dev` for development.
- **Frontend test runner**: Uses custom Jest config (`jest.config.js`), not `react-scripts test` despite CRA setup.
- **Empty test file**: `backend/src/tests/tests-ELH.tests.ts` exists but is empty (placeholder).
- **Port conflicts**: Backend expects 3010, frontend expects 3000. Ensure no other services use these ports.

## What to preserve

This is a learning/demo project (AI4Devs TDD exercise). Keep existing patterns:
- Domain-driven folder structure in backend
- Prisma as sole ORM
- TypeScript strict mode
- Simple CORS setup (no auth layer visible)
