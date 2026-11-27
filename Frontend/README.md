# Package Tracking Frontend

The frontend application for our Package Tracking System, built with Angular.

## Technologies
- Angular 22
- TypeScript
- HTML
- CSS
- Node.js
- npm

## Prerequisites

- Node.js 26.13.0
- npm 11.20.0

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Menna010/package-tracking-frontend.git
```

### 2. Navigate to the project

```bash
cd package-tracking-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm start
```

### 5. Open the application

Visit http://localhost:4200/

## Available Commands

| Command | Description |
|---|---|
| `npm start` | Start development server |
| `npm run build` | Build the application |
| `npm test` | Run unit tests |

## Authentication

The authentication pages are available at `/register` and `/login`. The app uses the expected Auth Service contract:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (available for future profile/session refresh work)

`src/environments/environment.ts` holds the configurable `apiBaseUrl`. Its default is `/api`, which is intended to be proxied to the Node.js Auth Service during development. No mock authentication is used.

### Development API proxy

`npm start` automatically loads `proxy.conf.json`. It forwards `/api/auth/**` to the Auth Service at `http://localhost:3001` without rewriting the request path; for example, `/api/auth/register` remains `/api/auth/register` at the Auth Service. Restart the Angular development server after changing proxy configuration.

On login, the returned JWT and user object are stored only in `sessionStorage`. The HTTP interceptor adds `Authorization: Bearer <token>` to non-login/register requests targeting the configured API base URL. A `401` clears that session and returns the user to login without redirecting repeatedly.

### Protecting teammate routes

Use `authGuard` for any authenticated route:

```ts
{ path: 'orders', component: MyOrdersComponent, canActivate: [authGuard] }
```

Use `roleGuard` with `data.roles` for role-specific routes. Frontend guards improve navigation only; the backend must still enforce authorization.

```ts
{ path: 'admin', component: AdminComponent, canActivate: [roleGuard], data: { roles: ['ADMIN'] } }
```

## Project Structure

```text
src/
├── app/
│   ├── core/
│   ├── shared/
│   └── features/
│       ├── auth/
│       ├── orders/
│       ├── courier/
│       └── admin/
├── environments/
└── styles.css

public/
```

## Team Notes

Refer to `TEAM-NOTES.md`, `Frontend structure`, and `Team division` for the team's planning documents.
