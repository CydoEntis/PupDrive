# PupDrive Template

The distributed template pairs a secure .NET 8 Minimal API backend with a React 19 (Vite + TanStack) frontend, shipping authentication, admin UX, and deployment-ready scripts right out of the box.

## Table of contents

1. [Included features](#included-features)
2. [Directory breakdown](#directory-breakdown)
3. [Quick start](#quick-start)
4. [Configuration details](#configuration-details)
5. [Running the stack](#running-the-stack)
6. [Feature highlights with examples](#feature-highlights-with-examples)
7. [Customization guide](#customization-guide)
8. [Testing and health checks](#testing-and-health-checks)
9. [Production build and deployment](#production-build-and-deployment)
10. [Troubleshooting](#troubleshooting)
11. [Support and documentation](#support-and-documentation)
12. [Contributing](#contributing)
13. [License and acknowledgments](#license-and-acknowledgments)

## Included features

- Backend API with JWT + refresh tokens, session auditing, email verification, and Pawthorize-powered auth flows.
- React + TanStack frontend shell with shadcn/ui components, state management, and auth guards.
- Admin dashboard for user management, session revocation, and audit trails.
- Shared utilities (API client, validation schemas, hooks) and theme-friendly styling.
- Multiple landing page designs (Classic, Bold, Showcase, Developer) — chosen at generation time.
- Two app shell layouts: **Sidebar** (collapsible side nav) or **Top Nav** (horizontal nav bar).
- 12 color palettes with light/dark mode — keyboard arrow keys cycle through them.
- Deployment-ready scripts for dev, build, and migrations defined in `package.json`.

## Directory breakdown

```
template/
├── backend/PupDrive.Api/        # ASP.NET Minimal API project (features, infrastructure, migrations)
├── frontend/app/                # Vite + React TanStack frontend (components, routes, styles)
├── .env.example                # Frontend environment variables reference
├── package.json                # Template scripts (setup, dev, build, migrations)
└── README.md                   # You are reading it
```

## Quick start

1. Install prerequisites:
   - [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
   - [Node.js 18+ LTS](https://nodejs.org/) (npm is included)
   - [PostgreSQL 16+](https://www.postgresql.org/download/)
2. Install dependencies:
   ```bash
   cd template
   npm run setup
   ```
   This runs `npm install` for the frontend and `dotnet restore` for the backend.
3. Create the database:
   ```sql
   CREATE DATABASE pupdrive;
   ```
4. Set secrets via user secrets (development):
   ```bash
   cd backend/PupDrive.Api
   dotnet user-secrets init
   dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Database=your_database;Username=postgres;Password=yourStrongPassword"
   dotnet user-secrets set "Jwt:Secret" "a-32-character-secret"
   dotnet user-secrets set "Resend:ApiKey" "re_..."
   ```
5. Apply migrations:
   ```bash
   npm run db:migrate
   ```

## Configuration details

- `template/backend/PupDrive.Api/appsettings.json` is heavily commented for `Cors`, `ConnectionStrings`, `Jwt`, `Pawthorize`, `Resend`, and `FileStorage` sections. Use `dotnet user-secrets` or environment variables for secrets.
- `template/frontend/app/.env` requires:
  ```
  VITE_API_URL=http://localhost:5135
  ```
  Update this for alternative backend hosts before running Vite.
- OAuth providers: add credentials under `Pawthorize:OAuth:Providers:<Name>` and keep `RedirectUri` (e.g., `https://yourdomain/api/auth/google/callback`) synchronized with provider dashboards.

## Running the stack

| Command                                 | Purpose                                               |
| --------------------------------------- | ----------------------------------------------------- |
| `npm run dev`                           | Runs frontend + backend together via `concurrently`.  |
| `npm run dev:frontend`                  | Frontend only (Vite dev server with HMR).             |
| `npm run dev:backend`                   | Backend only (Swagger-enabled API server).            |
| `npm run build:frontend`                | Produces production assets under `frontend/app/dist`. |
| `npm run build:backend`                 | Builds the .NET API for deployment.                   |
| `npm run db:migrate`                    | Applies pending EF Core migrations.                   |
| `npm run db:migration -- MigrationName` | Creates a new migration with the provided name.       |

### Swagger exploration

After running the backend, visit `http://localhost:5135/swagger` to inspect endpoints, payloads, and auth requirements.

### Sample login request

```bash
curl -i http://localhost:5135/api/account/login \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"Password123!"}'
```

Expect:

1. `data.accessToken` and `data.expiresIn` in the JSON payload.
2. `.AspNetCore.RefreshToken` cookie with the refresh token.
3. Future POST/PUT/DELETE requests send `_csrf` header obtained from `/api/account/csrf-token`.

## Feature highlights with examples

- **Authentication & sessions**: JWT access, httpOnly refresh cookies, multi-session listing, remember-me flows, password reset, email verification.
- **OAuth**: Google/Discord configured; link/unlink providers from user settings.
- **User management**: Avatar uploads, profile edits, email/password changes, account deletion.
- **Admin dashboard**: User listings with search/pagination, role toggles, session revocation, audit metadata.
- **Security tooling**: CSRF tokens, rate limiting, account lockout, configurable password policy.
- **Frontend utilities**: TanStack Query + shared `apiClient`, layout components, global stores.

## Customization guide

### Landing page

Your landing page component lives in `frontend/app/src/features/landing/`. Each variant exports a single component with all customizable constants (app name, badge text, features list, testimonials) defined at the top of the file. Edit those constants to update your copy without touching JSX.

### Navigation or layout tweaks

1. Edit `frontend/app/src/features/layouts/private/config.ts` to change sections, titles, or icons.
2. Create new TanStack route files under `frontend/app/src/routes/_authenticated/<page>.tsx`.
3. The app shell (Sidebar or Top Nav) wraps all authenticated routes via the `_authenticated.tsx` layout.

### Theme and color palette

The active palette is stored in `localStorage` and applied via CSS custom properties. To add or edit palettes, update `frontend/app/src/features/theme/palettes.ts`. Each palette defines `light` and `dark` objects mapping CSS variable names to `oklch()` values. Arrow keys cycle palettes globally.

### Backend feature extension

1. Create `template/backend/PupDrive.Api/Features/YourFeature/` with DTOs, validators, and handlers.
2. Add endpoint registration (`YourFeatureEndpoints.cs`) and call `YourFeatureEndpoints.MapEndpoints(app);` inside `Program.cs`.
3. On the frontend, add `template/frontend/app/src/features/your-feature/` with hooks/forms and create a route.

### Example: add a “Session history” page

1. Backend: expose `GET /api/account/sessions` returning filtered session rows.
2. Frontend: add `src/features/profile/sessions` with TanStack Query to consume that endpoint.
3. Add the route file under `src/routes/(app)/profile/sessions/page.tsx`.
4. Surface the page through the private layout navigation configuration.

## Testing and health checks

- Frontend tests:
  ```bash
  npm run test
  ```
- Backend tests (if you add a `PupDrive.Api.Tests` project):
  ```bash
  dotnet test template/backend/PupDrive.Api.Tests
  ```
- Health endpoint: `http://localhost:5135/health`.
- Use TanStack Query DevTools to inspect cache issues and Serilog sinks for backend telemetry.

## Production build and deployment

1. Build frontend assets:
   ```bash
   npm run build:frontend
   ```
2. Publish backend:
   ```bash
   dotnet publish -c Release backend/PupDrive.Api
   ```
3. Serve frontend dist from a CDN or via the backend.
4. Provide secrets through environment variables or a vault (JWT, DB, Resend, OAuth).
5. Run `dotnet ef database update` before launching production.
6. Monitor health endpoints and logs after deployment.

## Troubleshooting

- **401/403**: verify secrets, cookie domains, and clear `.AspNetCore.RefreshToken`.
- **Vite reports `VITE_API_URL` undefined**: recreate `.env` from `.env.example` and restart `npm run dev:frontend`.
- **Migrations fail**: delete the problematic migration, rerun `dotnet ef migrations add <Name>`, then `npm run db:migrate`.
- **OAuth redirect mismatch**: keep `RedirectUri` values in sync between `appsettings.json` and the provider dashboard.

## Support

For architecture conventions and AI assistant guidance, see **CLAUDE.md** in the project root.
