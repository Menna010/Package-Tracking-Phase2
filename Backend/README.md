
# Package Tracking System - Backend

Backend environment for the Package Tracking and Delivery Management System, organized into three independent microservices using Node.js and Express.js.

## Technology Stack

- Node.js
- Express.js
- PostgreSQL
- JavaScript
- npm
- Git and GitHub

## Architecture

The backend is organized into three microservices:

| Microservice | Port | Responsibility |
|---|---:|---|
| Auth Service | 3001 | Authentication and user management |
| Order Service | 3002 | Package order management |
| Delivery Service | 3003 | Courier assignments and delivery management |

Each microservice has its own dependencies, configuration, and Express application.

## Project Structure

```text
package-tracking-backend/
├── backend/
│   └── services/
│       ├── auth-service/
│       ├── order-service/
│       └── delivery-service/
├── database/
├── postman/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

- Node.js
- npm
- PostgreSQL

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Menna010/package-tracking-backend.git
cd package-tracking-backend
```

### 2. Install dependencies

```bash
npm install --prefix backend/services/auth-service
npm install --prefix backend/services/order-service
npm install --prefix backend/services/delivery-service
```

If npm reports `UNABLE_TO_VERIFY_LEAF_SIGNATURE` on Windows, use the Windows certificate store for that terminal session (this keeps certificate verification enabled):

```powershell
$env:NODE_OPTIONS = "--use-system-ca"
```

### 3. Configure environment variables

Create a `.env` file in the backend root directory by copying `.env.example`.

```powershell
Copy-Item .env.example .env
```

Update the database credentials according to your local PostgreSQL configuration.

Each team member must configure their own `.env` file.

### 4. Database setup

The project uses PostgreSQL.

Create a database named `package_tracking`.

Make sure the PostgreSQL port and credentials in `.env` match your local installation.

Run the schema scripts in this order. `orders.sql` intentionally uses a logical `customer_id` reference because the Auth and Order services own separate data. Likewise, the assignment user references are logical references.

```powershell
psql -U postgres -d package_tracking -f database/users.sql
psql -U postgres -d package_tracking -f database/orders.sql
psql -U postgres -d package_tracking -f database/order_status_history.sql
psql -U postgres -d package_tracking -f database/delivery_assignments.sql
```

### 5. Run the microservices

Run each service in a separate terminal from the backend root directory.

Auth Service:

```bash
npm run dev:auth
```

Order Service:

```bash
npm run dev:order
```

Delivery Service:

```bash
npm run dev:delivery
```

### 6. Health Checks

| Microservice | Health Check URL |
|---|---|
| Auth Service | http://localhost:3001/health |
| Order Service | http://localhost:3002/health |
| Delivery Service | http://localhost:3003/health |

## Available Root Scripts

| Command | Description |
|---|---|
| `npm run dev:auth` | Start Auth Service in development mode |
| `npm run dev:order` | Start Order Service in development mode |
| `npm run dev:delivery` | Start Delivery Service in development mode |
| `npm run start:auth` | Start Auth Service |
| `npm run start:order` | Start Order Service |
| `npm run start:delivery` | Start Delivery Service |

## Environment Variables

See `.env.example` for the required environment variables.

Never commit or share your actual `.env` file.

## Team Development

- Create a separate branch for each feature.
- Do not push directly to `main`.
- Submit changes through Pull Requests.
- Keep dependencies synchronized using each microservice's `package.json` and `package-lock.json`.

## Team Ownership

| Teammate | Owned area | Files |
|---|---|---|
| 1 — Authentication | Auth Service | `backend/services/auth-service/`, `database/users.sql` |
| 2 — Orders | Basic Order Service | `orderModel.js`, `orderRoutes.js`, `orderController.js`, `orderService.js`, `database/orders.sql` |
| 3 — Courier | Order details, order status, status history, courier work | `orderDetails*`, `orderStatus*`, `courier*`, `database/order_status_history.sql` |
| 4 — Admin | Admin order and assignment work | `adminOrder*`, `adminAssignment*`, `assignment*`, `database/delivery_assignments.sql` |

## VS Code

The repository includes debug profiles and npm tasks for all three services. Open this folder in VS Code, select **Run and Debug**, then start the service you need. Recommended extensions are listed in `.vscode/extensions.json`.

## Current Status

The three microservice environments have been created with basic Express startup and health-check routes.

Business functionality and database integration will be implemented in later development stages.
