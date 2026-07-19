# Employee Management System (EMS)

A full-stack Employee Management System built for the Full Stack Developer hiring assignment. It covers authentication, role-based access control, employee CRUD, organizational hierarchy with cycle protection, a dashboard with charts, and a handful of the bonus features (pagination, soft delete, CSV import, dark mode, Docker, unit tests).

## Why it's built this way

Rather than splitting auth into a separate "User" model, I folded login credentials directly into the `Employee` document — every employee is a user, and every user is an employee, so a Super Admin, an HR Manager, and a regular staff member are all rows in the same collection, distinguished by a `role` field. This kept the data model honest to the real-world shape of the problem instead of maintaining two collections that always have to stay in sync.

## Tech stack

- **Frontend:** Next.js (Pages Router) + TypeScript + Tailwind CSS, React Hook Form + Zod for validation, Recharts for the dashboard charts
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (sent as a Bearer token and mirrored into an httpOnly cookie) + bcrypt password hashing

## Project structure

```
ems/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/Employee.js        # doubles as the "user" model
│   │   ├── middleware/auth.js        # JWT verification + role guard
│   │   ├── middleware/validators.js  # express-validator rule sets
│   │   ├── controllers/              # auth, employee, org, dashboard
│   │   ├── routes/
│   │   └── utils/                    # token signing, seed script, cycle detection
│   ├── tests/                        # Jest unit tests
│   └── Dockerfile
├── frontend/
│   ├── pages/                        # login, dashboard, employees, organization, profile
│   ├── src/
│   │   ├── components/               # Layout, Sidebar, EmployeeForm, OrgTree, etc.
│   │   ├── context/                  # AuthContext, ThemeContext
│   │   ├── lib/api.ts                # axios client
│   │   └── types/
│   └── Dockerfile
└── docker-compose.yml
```

## Getting it running locally

### 1. Backend

```bash
cd backend
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET if needed
npm install
npm run seed               # creates a Super Admin, HR Manager, and a few sample employees
npm run dev                 # http://localhost:5000
```

You'll need a MongoDB instance running — either install it locally or point `MONGO_URI` in `.env` at a hosted cluster (MongoDB Atlas works fine).

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

### 3. Or just use Docker

```bash
docker compose up --build
```

This spins up MongoDB, the API, and the Next.js app together. Once it's up, exec into the backend container once to seed data:

```bash
docker exec -it ems-backend npm run seed
```

### Demo logins (after seeding)

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@ems.com | Admin@123 |
| HR Manager | hr@ems.com | Hr@12345 |
| Employee | priya.nair@ems.com | Employee@123 |

The login page has one-click buttons to fill these in.

## Role-based access control

| Action | Super Admin | HR Manager | Employee |
|---|---|---|---|
| View employee list / search / filter | ✅ | ✅ | ❌ (own profile only) |
| Create employee | ✅ | ✅ (cannot set role to Super Admin) | ❌ |
| Edit any employee | ✅ | ✅ (cannot assign Super Admin) | ❌ |
| Edit own profile (limited fields: phone, photo) | ✅ | ✅ | ✅ |
| Delete employee (soft delete) | ✅ | ❌ | ❌ |
| Assign reporting manager | ✅ | ✅ | ❌ |
| View dashboard & org chart | ✅ | ✅ | ❌ |

RBAC is enforced twice — once in the Express middleware/controllers (the real gate) and again in the UI (so people aren't shown controls they can't actually use). Never trust the frontend alone for this.

## Organizational hierarchy

- `reportingManager` on each employee points at another employee's `_id`.
- Before any manager assignment is saved (on create, update, or the dedicated `PATCH /manager` endpoint), the backend walks up the proposed manager's own chain to make sure the employee being edited doesn't show up anywhere in it — that's what stops A reporting to B while B (directly or transitively) reports to A.
- `GET /api/organization/tree` recursively builds a nested tree from the roots down, which the frontend renders as a connector-line diagram.
- Deleting someone detaches their direct reports (`reportingManager` gets reset to `null`) rather than leaving dangling references.

## Validation

Every write goes through `express-validator` on the backend (email format, 10-digit phone, non-negative salary, required fields, valid ISO dates, valid enum values for role/status) — this is the actual enforcement layer. The frontend mirrors the same rules with Zod + React Hook Form purely for fast feedback; it is not a substitute for the backend checks.

## Bonus features implemented

- **Pagination** on the employee list (`page` / `limit` query params)
- **Soft delete** — deleted employees are flagged `isDeleted: true` and excluded from all normal queries rather than being removed
- **CSV import** (`POST /api/employees/import`) — upload a CSV with the standard employee columns and it'll create rows in bulk, reporting which rows failed and why
- **Dashboard charts** — department headcount bar chart + role breakdown pie chart (Recharts)
- **Dark mode** — persisted to `localStorage`, respects `prefers-color-scheme` on first load
- **Docker** — `docker-compose.yml` covers Mongo + API + frontend
- **Unit tests** — Jest tests for the circular-reporting detection logic (the trickiest piece of business logic in the app)

Not implemented in this pass: live deployment (no hosting account tied to this assignment) and a full backend integration test suite against a real database — I focused test coverage on the hierarchy logic since that's where a bug would actually be dangerous.

## API documentation

See [`API_DOCS.md`](./API_DOCS.md) for the full endpoint reference with example requests and responses.

## A few implementation notes

- Passwords are hashed with bcrypt (`bcryptjs`) before ever touching the database, and the schema uses `select: false` on the password field so it's never returned unless explicitly asked for.
- `employeeId` (e.g. `EMP0001`) is generated automatically on creation, so nobody has to think about numbering.
- The JSON error shape is consistent across the API: `{ message, errors?: [{ field, message }] }`.
- I named the visual identity "the Ledger" — deep navy/amber palette, monospace employee IDs, and a connector-line org tree — mostly so the dashboard didn't end up looking like every other admin template.
