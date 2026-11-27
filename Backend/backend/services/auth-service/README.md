# Auth Service

Authentication service for registration, login, JWT authentication, and role authorization.

## Environment

Copy the repository `.env.example` to `.env` and configure:

```dotenv
AUTH_SERVICE_PORT=3001
JWT_SECRET=use_a_long_random_secret
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:4200
```

The PostgreSQL connection variables are also required for real requests. This service uses the `users` table defined in `database/users.sql`; `db.js` owns connection configuration and is intentionally not changed here.

## Endpoints

- `POST /api/auth/register` — accepts `name`, `email`, `phone`, and `password`; always creates a `CUSTOMER` with a null `approval_status`.
- `POST /api/auth/login` — accepts `email` and `password`; returns a signed JWT.
- `GET /api/auth/me` — requires `Authorization: Bearer <token>` and returns the current user.
- `GET /health` — service health check.

User responses never contain `password_hash`. Login failure always returns the same `401` response for unknown emails and incorrect passwords.

JWT payloads contain only:

```json
{ "userId": "uuid", "role": "CUSTOMER", "iat": 0, "exp": 0 }
```

Use `authMiddleware` before protected routes and `requireRole("ADMIN")` (or another supported role) for role checks. Roles are `CUSTOMER`, `COURIER`, and `ADMIN`.

## Commands

From the repository root:

```powershell
npm run start:auth
npm --prefix backend/services/auth-service test
```

Tests inject an in-memory repository and do not connect to PostgreSQL. Production requests use the PostgreSQL-backed repository only; there is no fallback to mock users. Angular should retain the JWT using its project-approved storage strategy and send it as a Bearer token on protected requests.
