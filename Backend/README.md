# HouseHub API

The backend for HouseHub, an app where roommates share a house, split expenses and track chores.

**Stack:** Node.js · Express 5 · TypeScript · PostgreSQL (plain SQL with `pg`, no ORM) · zod for validation

---

## Architecture

A **modular monolith**: one app and one database, split into feature **modules**
(`auth`, `houses`, `members`, `chores`, `expenses`). Each module is **layered**, and
every layer has one job:

```
 HTTP request
      │
      ▼
┌────────────────────────────────────────────────────────────┐
│ Express app (app.ts)                                       │
│   express.json()  →  auth middleware  →  validateBody()    │
└────────────────────────────┬───────────────────────────────┘
                             ▼
┌──────────────┐   which URL goes to which controller function
│  routes      │   e.g. POST /api/houses → housesController.create
└──────┬───────┘
       ▼
┌──────────────┐   reads req, calls the service, sends res
│  controller  │   ✗ no SQL here
└──────┬───────┘
       ▼
┌──────────────┐   business rules ("only members can see a house")
│  service     │   ✗ no req/res here, ✗ no SQL here
└──────┬───────┘
       ▼
┌──────────────┐   all SQL queries for this module
│  repository  │
└──────┬───────┘
       ▼
┌──────────────┐
│  PostgreSQL  │
└──────────────┘

 Any error thrown in any layer ──► common/errorHandler.ts ──► JSON error response
```

Why layers? Each piece can be read, changed and tested on its own. Swapping
PostgreSQL for something else would only touch repositories; adding a mobile app
would only add new routes and controllers.

## Folder structure

```
src/
  modules/          one folder per feature
    auth/           register, login, JWT                (Step 3)
    houses/         create a house, get my house        (Step 3)
    members/        join with a code, list members      (Step 3)
    chores/         (later)
    expenses/       (later)
  common/
    AppError.ts     error class that carries an HTTP status code
    errorHandler.ts turns any error into a JSON response
    notFound.ts     404 for unknown URLs
    validate.ts     checks req.body with a zod schema
  db/
    pool.ts         PostgreSQL connection pool
    migrate.ts      runs the SQL migration files in order
    migrations/     001_create_users.sql, 002_..., one table per file
  realtime/         WebSockets (later)
  app.ts            builds the Express app (middleware, routes, error handler)
  config.ts         reads and checks .env
  server.ts         starts the app on a port
```

## Database

```
users ──< house_members >── houses
  │                           │
  │                           ├──< chores        (assigned_to → users)
  │                           │
  │                           └──< expenses ──< expense_splits
  │                                (paid_by → users)  (user_id → users)
```

| Table | Why it exists |
|---|---|
| `users` | Accounts: name, unique lowercase email, bcrypt password hash |
| `houses` | One per apartment, with a unique 6-character `join_code` |
| `house_members` | Join table: who lives where, plus role, avatar color and join date. `UNIQUE(user_id)` = one house per user |
| `chores` | A chore, its day of the week (0 = Sunday) and who it's assigned to |
| `expenses` | A shared cost and who paid. Money is stored in **cents** (`1250` = $12.50) so the math is exact |
| `expense_splits` | One row per person per expense: how much each person owes |

---

## Setup

### 1. Requirements
- Node.js 20+
- PostgreSQL 13+ running locally

### 2. Install packages
```bash
cd Backend
npm install
```

### 3. Create the database
Using `psql` (on Windows it's in `C:\Program Files\PostgreSQL\<version>\bin\`):
```bash
psql -U postgres -c "CREATE DATABASE househub;"
```
Or in pgAdmin: right-click **Databases → Create → Database…**, name it `househub`.

### 4. Settings
```bash
cp .env.example .env
```
Then open `.env` and put your PostgreSQL password into `DATABASE_URL`.
`.env` is git-ignored, so it is never committed.

### 5. Create the tables
```bash
npm run migrate
```
This runs each file in `src/db/migrations` once, in order. Running it again is
safe: files that already ran are skipped.

### 6. Start the API
```bash
npm run dev
```
Check it at http://localhost:4000/health. You should see:
```json
{ "status": "ok", "database": "connected" }
```

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the API and restart on every save |
| `npm run migrate` | Apply new database migrations |
| `npm run typecheck` | Check TypeScript types without building |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled app from `dist/` |

## Endpoints
🔒 = needs the header `Authorization: Bearer <token>` (the token comes from register or login).

| Method | URL | Body | Description |
|---|---|---|---|
| GET | `/health` | | API status and database connection |
| POST | `/api/auth/register` | `{ name, email, password }` | Create an account. Returns `{ user, token }` (201) |
| POST | `/api/auth/login` | `{ email, password }` | Log in. Returns `{ user, token }` |
| GET | `/api/auth/me` 🔒 | | The logged-in user: `{ user }` |

`user` looks like `{ id, name, email, houseId }`. `houseId` is `null` until you create or join a house.

More endpoints are added module by module.

## How auth works
1. **Register / login:** the password is hashed with **bcrypt** (never stored as plain text), and
   the API returns a **JWT**: a signed token that contains the user id.
2. **Every protected request** sends that token in the `Authorization` header.
3. **`requireAuth` middleware** checks the token's signature with `JWT_SECRET`. If it's valid, it puts
   the user id on `req.userId`. If not, the request stops with `401`.
4. No sessions are stored on the server ("stateless" auth). Tokens expire after `JWT_EXPIRES_IN`.

## Errors
Every error response has the same shape:
```json
{ "error": "Invalid input", "details": [{ "field": "email", "message": "Invalid email" }] }
```
`details` only appears when there is something extra to show, like invalid fields.
