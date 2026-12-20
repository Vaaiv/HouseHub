# HouseHub — System Design Notes (Interview Prep)

A running list of every system design concept used in HouseHub.
For each one: **what it is**, **where it is in HouseHub**, and **how to say it in an interview**.

Last updated: 2026-12-20 (houses module)

---

## 1. Architecture

### Modular monolith
- **What:** One app and one deployment, but the code is split into separate modules (auth, houses, members…) that don't reach into each other's insides.
- **In HouseHub:** `Backend/src/modules/auth/`, and later `houses/`, `members/`.
- **Interview line:** "I used a modular monolith: simple to deploy like a monolith, but organised by feature so any module could be split into its own microservice later if it needed to scale independently."

### Layered architecture (routes → controller → service → repository)
- **What:** Each layer has one job.
  - **Routes:** which URL goes to which function
  - **Controller:** reads the request, sends the response
  - **Service:** business rules ("a user can only be in one house")
  - **Repository:** the only layer that writes SQL
- **In HouseHub:** every module has these four files.
- **Interview line:** "Separation of concerns. Business logic doesn't know about HTTP or SQL, so I could swap Express or Postgres without rewriting the rules, and each layer is easy to test."

### Middleware
- **What:** Functions that run *before* the route handler and can stop the request.
- **In HouseHub:** `requireAuth` (are you logged in?), `validateBody` (is the input valid?), `errorHandler`, `notFound`.
- **Interview line:** "Cross-cutting concerns like auth and validation live in middleware, so they're written once and applied to any route."

### Health check endpoint
- **What:** A URL that reports whether the app and its dependencies are working.
- **In HouseHub:** `GET /health` returns `{"status":"ok","database":"connected"}`.
- **Interview line:** "Load balancers and orchestrators like Kubernetes call health checks to decide whether to send traffic to an instance or restart it."

---

## 2. Database

### Connection pooling
- **What:** Keep a few database connections open and reuse them, instead of opening a new one for every request (which is slow).
- **In HouseHub:** `Backend/src/db/pool.ts` uses `pg.Pool`.
- **Interview line:** "Opening a DB connection costs a TCP handshake plus authentication. A pool amortises that, and it also caps the number of connections so we don't overload Postgres."

### Database migrations
- **What:** Numbered SQL files that change the database structure step by step, run in order.
- **In HouseHub:** `Backend/src/db/migrations/001…006`, run with `npm run migrate`.
- **Interview line:** "Schema changes are version-controlled like code, so every environment (dev, staging, prod) has the identical schema. You never change tables by hand, and to change something you add a new migration instead of editing an old one."

### UUIDs as primary keys
- **What:** Random IDs like `4f1f2420-cbb0-…` instead of 1, 2, 3.
- **In HouseHub:** every table's `id`.
- **Interview line:** "UUIDs can't be guessed (no one can try `/users/2` to see the next user), and they can be generated anywhere without asking the database, which helps if the data is ever split across servers."
- **Trade-off:** bigger than integers (16 bytes vs 4–8) and slightly slower to index.

### Money stored as integer cents
- **What:** Store ₹10.50 as `1050`, never as the decimal `10.50`.
- **In HouseHub:** the expenses tables.
- **Interview line:** "Floating-point can't represent 0.1 exactly, so 0.1 + 0.2 = 0.30000000000000004. Integers avoid rounding errors in money."

### Constraints enforce rules in the database (data integrity)
- **What:** The database itself refuses bad data, even if the code has a bug.
- **In HouseHub:**
  - `UNIQUE (email)`: no duplicate accounts
  - `UNIQUE (join_code)`: no two houses with the same code
  - `UNIQUE (user_id)` in `house_members`: **one house per user**
  - `CHECK (role IN ('owner','member'))`: no made-up roles
  - `REFERENCES` (foreign keys): a member must point to a real user and a real house
- **Interview line:** "Validation in code can be skipped by a bug or a race condition. A constraint is the last line of defence. For example, two requests joining at the same instant both pass the code check, but the unique constraint lets only one succeed."

### Join table (many-to-many)
- **What:** A table that links two other tables and can carry its own data.
- **In HouseHub:** `house_members` links `users` ↔ `houses` and stores `role`, `avatar_color`, `joined_at`.
- **Interview line:** "Because membership is its own table, going from 'one house per user' to 'many houses per user' only means dropping one UNIQUE constraint. No redesign needed."

### Transactions (atomicity: all or nothing)
- **What:** Group several SQL statements so they all succeed together, or all get undone. `BEGIN` → statements → `COMMIT` (save everything) or `ROLLBACK` (undo everything).
- **In HouseHub:** creating a house is 2 inserts (the house + the owner's membership), wrapped in a transaction in `houses.repository.ts → createHouseWithOwner`. Without it, a failure between the two would leave a house with nobody in it.
- **Detail worth mentioning:** a transaction must run on **one** connection, so we borrow one with `pool.connect()` and **always** `release()` it in `finally`. Forgetting that leaks connections until the pool runs out and the app hangs.
- **Interview line:** "This is the A in ACID: atomicity. Multi-step writes that must stay consistent go in a transaction."
- **Proven in testing:** 5 simultaneous 'create house' requests → exactly one house, and no orphaned empty houses.

### Race conditions: check-then-act
- **What:** Two requests at the same moment both pass a check ("is the user in a house?") before either one writes, so both write.
- **In HouseHub:** a double-clicked "Create house" button. We keep the friendly check in the service, but the **real guarantee** is the database's `UNIQUE (user_id)`. We catch that error and turn it into a clean 409.
- **Interview line:** "Application-level checks are for nice error messages. Correctness under concurrency comes from database constraints, or from locks or transactions."
- **Knowing when NOT to bother:** two people joining at once might get the same avatar color. That's harmless, so no locking. Interviewers like hearing you weighed the cost.

### Retry on collision
- **What:** Random join codes can (rarely) repeat. Instead of checking "is this code free?" first (another race), just insert. If the UNIQUE rule rejects it, generate a new code and retry, up to 5 times.
- **In HouseHub:** `houses.service.ts → createHouse`. We use the constraint **name** (`houses_join_code_key` vs `house_members_user_id_key`) to tell which rule failed.
- **Interview line:** "Optimistic approach: assume success, and handle the rare conflict."

### ON DELETE behaviour
- **In HouseHub:** `ON DELETE CASCADE` (delete a house → its memberships go too) vs `ON DELETE RESTRICT` (you can't delete a user who created a house).
- **Interview line:** "I decided explicitly what happens to dependent rows, so deletes never leave orphaned data."

---

## 3. Security

### Password hashing (bcrypt)
- **What:** Store a one-way scrambled version of the password, never the password itself.
- **In HouseHub:** `users.password_hash` looks like `$2b$10$9F5L…`. The `10` is the *cost factor*.
- **Interview line:** "bcrypt is deliberately slow and salted, so even if the database leaks, attackers can't reverse the hashes or use precomputed rainbow tables. The cost factor can be raised as hardware gets faster."

### JWT (JSON Web Token): stateless authentication
- **What:** At login the server gives a signed token. The client sends it with every request (`Authorization: Bearer …`). The server checks the signature and needs no session lookup.
- **In HouseHub:** `/api/auth/login` returns a token, and `requireAuth` verifies it.
- **Interview line:** "JWTs are stateless, so any server instance can verify them without a shared session store, which makes horizontal scaling easy."
- **Trade-off to mention:** "You can't easily revoke a JWT before it expires. Fixes are short expiry plus refresh tokens, or a denylist."

### Preventing user enumeration
- **What:** Don't reveal whether an email has an account.
- **In HouseHub:** a wrong login always says "Invalid email or password", never "wrong password".
- **Interview line:** "Otherwise an attacker could test emails to find valid accounts, then target them."

### Server-side validation
- **What:** Never trust the client. Check every input on the server.
- **In HouseHub:** zod schemas (`registerSchema`, `loginSchema`) plus `validateBody`.
- **Interview line:** "Frontend validation is for user experience. Backend validation is for security, because anyone can send requests with curl and skip the frontend."

### Secrets in environment variables
- **What:** Passwords and keys live in `.env`, not in the code.
- **In HouseHub:** `DATABASE_URL`, `JWT_SECRET` in `Backend/.env`, checked at startup by `config.ts`.
- **Interview line:** "Secrets never go into git. Each environment has its own values, and the app fails fast at startup if one is missing."
- **`.env.example`:** a committed copy with placeholder values, so others know which settings to fill in. It's the standard convention (also seen as `.env.sample` or `.env.template`).
- **12-Factor App, factor III "Config":** keep config in the environment, not in the code. The same code runs in dev, staging and prod, and only the environment values differ.
- **In production:** no `.env` file at all. Secrets are set in the hosting platform's settings (Render, Railway, Vercel) or a secret manager (AWS Secrets Manager, Vault).
- **If a secret leaks into git:** deleting the file later is NOT enough, because it stays in the history. **Rotate** it (change the password or key) immediately.

### Role-based access control (RBAC)
- **What:** Each user has a role, and the role decides what they're allowed to do.
- **In HouseHub:** `house_members.role` is `owner` or `member`. Only the owner can rename the house.
- **Interview line:** "Permissions are attached to roles, not individual users, so the rules stay simple as the app grows."
- **401 vs 403:** 401 Unauthorized = "I don't know who you are" (not logged in). 403 Forbidden = "I know who you are, but you're not allowed" (a member trying to rename). Interviewers often ask this.

### Secure random numbers
- **What:** `Math.random()` is predictable. `crypto.randomInt()` is cryptographically secure.
- **In HouseHub:** join codes use `randomInt`, from 32 characters (no confusing O/0, I/1) × 6 positions ≈ 1 billion codes.
- **Interview line:** "Anything that acts like a secret (codes, tokens) must come from a CSPRNG, or an attacker could predict them."

---

## 3b. API design

### REST conventions
- **In HouseHub:** `POST /api/houses` (create), `GET /api/houses/me` (read), `PATCH /api/houses/me` (partial update), `POST /api/houses/join` (an action).
- **Status codes used:** 200 OK, 201 Created, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict (already in a house / email taken), 500 our bug, 503 database down.
- **PATCH vs PUT:** PATCH changes part of a resource, PUT replaces the whole thing.
- **`/me` routes:** the server takes the user from the token, never from the URL, so you can't ask for someone else's house by changing an id.

### Separation of concerns between backend and frontend
- **In HouseHub:** the backend stores avatar colors as plain names (`"sky"`), not Tailwind CSS classes. How a color looks is the frontend's job.
- **Interview line:** "The API shouldn't know how the client renders things. Then a mobile app could use the same API."

---

## 4. Product / design principles

### YAGNI: "You Aren't Gonna Need It"
- **What:** Don't build features before you need them.
- **In HouseHub:** a house has only a name, no address. An address can be added later with a new migration.
- **Interview line:** "I kept the schema minimal and relied on migrations to evolve it, because every unused field is extra code to validate and maintain."

---

## 5. Open design questions (good interview discussion topics)

- **What happens when the owner leaves the house?** Option: pass ownership to the member who joined earliest (`joined_at`).
- **Can an owner remove a member?** And what happens to that member's unpaid expenses?
- **Join code security:** ≈ 1 billion combinations. Should codes expire? Should we rate-limit join attempts, so nobody can guess codes by brute force? Should the owner be able to generate a new code?
- **Max members per house?** Not limited yet (YAGNI). If added, it's another check-then-act race: two people joining as the 10th member at once.

---

## Coming up (concepts we'll meet later)
- Transactions for money (splitting an expense across members)
- Idempotency (pressing "pay" twice shouldn't pay twice)
- Real-time updates with WebSockets / pub-sub (socket.io)
- Caching
- Rate limiting
- Horizontal scaling
