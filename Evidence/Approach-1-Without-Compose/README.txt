# Phase 2 – Approach 1: Without Compose

## Deployment Method
All three containers were created and started manually using Podman commands, without using a Compose file.

## Containers
- Database: PostgreSQL
- Backend: Node.js (Auth, Order, Delivery services)
- Frontend: Nginx

## Infrastructure
- Network: package-tracking-network
- Volume: package-tracking-db-data
- Secrets: db_password, jwt_secret

## Ports
- Frontend: 8080
- Auth Service: 3001
- Order Service: 3002
- Delivery Service: 3003
- PostgreSQL: 5433 (host) / 5432 (container)

## Verification Results
1. All three containers started successfully.
2. Database initialization completed and all four application tables were found.
3. Backend successfully connected to PostgreSQL.
4. Frontend successfully opened in the browser.
5. All three API routes responded through Nginx.
6. Login API returned the expected invalid-credentials response for a nonexistent test account.

## Result
Approach 1 – Manual Deployment using Podman was successfully demonstrated.