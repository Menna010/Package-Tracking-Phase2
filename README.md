# Package Tracking System – Phase 2

A containerized Package Tracking and Delivery Management System built using Angular, Node.js microservices, PostgreSQL, and Podman.

## 1. Project Overview

This project deploys a package tracking system using three separate containers:

- **Database:** PostgreSQL database for persistent data storage.
- **Backend:** Three Node.js microservices responsible for authentication, orders, and delivery management.
- **Frontend:** Angular application served through Nginx.

The project demonstrates containerization, inter-container communication, persistent storage, secret management, and multi-container deployment using Podman.

## 2. Architecture

The system consists of three main components:

| Component | Technology | Container Port | Host Port |
|---|---|---:|---:|
| Database | PostgreSQL 18 Alpine | 5432 | 5433 |
| Auth Service | Node.js / Express | 3001 | 3001 |
| Order Service | Node.js / Express | 3002 | 3002 |
| Delivery Service | Node.js / Express | 3003 | 3003 |
| Frontend | Angular / Nginx | 80 | 4200 |

### Communication

- The frontend communicates with the backend.
- The backend communicates with PostgreSQL using the internal database hostname `database`.
- All three containers are connected through the `package-tracking-network` network.
- PostgreSQL data is stored in the persistent `package-tracking-db-data` volume.

## 3. Technologies Used

- Podman
- Podman Compose
- Docker Hub
- Node.js 26
- Express.js
- Angular 22
- PostgreSQL 18
- Nginx
- JavaScript and TypeScript
- PowerShell

## 4. Project Structure

```text
Package-Tracking-Phase2/
│
├── Backend/
│   ├── backend/
│   │   └── services/
│   │       ├── auth-service/
│   │       ├── order-service/
│   │       └── delivery-service/
│   ├── Containerfile
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── Database/
│   ├── init/
│   └── Containerfile
│
├── Frontend/
│   ├── src/
│   ├── public/
│   ├── Containerfile
│   ├── nginx.conf
│   ├── package.json
│   └── package-lock.json
│
├── Evidence/
│   ├── Approach-2-With-Compose/
│   └── Docker-Hub/
│
├── compose.yaml
├── .gitignore
└── README.md
```

## 5. Prerequisites

Install the following tools:

- Podman
- Python
- `podman-compose` Python package
- Git

The project was tested using Podman and `podman-compose` on Windows.

Install `podman-compose` if necessary:

```powershell
py -m pip install podman-compose
```

For this environment, use `py -m podman_compose` to execute Compose commands.

## 6. Database Configuration

The database uses the official PostgreSQL 18 Alpine image.

**Database configuration:**

| Setting | Value |
|---|---|
| Database name | `package_tracking` |
| Database user | `postgres` |
| Internal port | `5432` |
| Host port | `5433` |
| Persistent volume | `package-tracking-db-data` |

The database password is provided through a Podman secret rather than being hardcoded in the Compose file.

The database initialization scripts are located in:

```text
Database/init/
```

## 7. Secrets Management

The Compose configuration uses two external Podman secrets:

- `db_password` – PostgreSQL database password.
- `jwt_secret` – JWT signing secret used by the backend.

These secrets must exist before starting the Compose application.

Create the secrets using files stored outside the project directory:

```powershell
podman secret create db_password "C:\path\to\db_password.txt"
podman secret create jwt_secret "C:\path\to\jwt_secret.txt"
```

Replace the example paths with the actual locations of your secret files.

Never commit actual passwords, JWT secrets, or `.env` files to GitHub.

## 8. Network and Persistent Volume

The Compose configuration uses an external network and an external named volume.

Create them before deployment if they do not already exist:

```powershell
podman network create package-tracking-network
```

```powershell
podman volume create package-tracking-db-data
```

The named volume stores PostgreSQL data outside the database container.

This allows database records to survive container recreation.

## 9. Deployment Using Podman Compose

Navigate to the project directory:

```powershell
cd Package-Tracking-Phase2
```

Start the application and build the images:

```powershell
py -m podman_compose up -d --build
```

Check the running containers:

```powershell
podman ps
```

View the Compose service status:

```powershell
py -m podman_compose ps
```

### Access the Application

Open the frontend:

http://localhost:4200

### Backend Health Checks

| Service | Health Check |
|---|---|
| Auth Service | http://localhost:3001/health |
| Order Service | http://localhost:3002/health |
| Delivery Service | http://localhost:3003/health |

Each endpoint should return a successful health response when its service is running.

### Stop the Application

```powershell
py -m podman_compose down
```

Stopping the containers does not require deleting the persistent database volume.

**Important:** Do not remove the named database volume if you want to preserve the stored records.

## 10. Manual Container Deployment

The project also includes a separate manual deployment approach in which the database, backend, and frontend containers are created and managed individually.

The three components use their respective Containerfiles:

- `Database/Containerfile`
- `Backend/Containerfile`
- `Frontend/Containerfile`

The manual deployment demonstrates:

- Building individual container images.
- Running the database container.
- Connecting the backend to the database.
- Running the frontend container.
- Exposing the application ports.
- Using persistent database storage.

Screenshots and verification results for the manual deployment are included in the `Evidence/` directory.

For the repeatable three-service deployment, use the Podman Compose instructions in Section 9.

## 11. Docker Hub Images

The project images were published to Docker Hub under the following repositories:

| Component | Docker Hub Image |
|---|---|
| Database | `mennatallahahmed/package-tracking-database:latest` |
| Backend | `mennatallahahmed/package-tracking-backend:latest` |
| Frontend | `mennatallahahmed/package-tracking-frontend:latest` |

Pull the images individually:

```powershell
podman pull docker.io/mennatallahahmed/package-tracking-database:latest
```

```powershell
podman pull docker.io/mennatallahahmed/package-tracking-backend:latest
```

```powershell
podman pull docker.io/mennatallahahmed/package-tracking-frontend:latest
```

The images were successfully pulled and verified.

## 12. Testing and Verification

The following deployment checks were performed:

- Database container startup.
- Backend and frontend container startup.
- Successful communication between the backend and database.
- Successful frontend access through port `4200`.
- Successful health checks for all three backend services.
- Docker Hub image publishing and pulling.
- Database volume persistence after database container recreation.
- Secret configuration in the Compose deployment.

The screenshots and test results are available in the `Evidence/` directory.

## 13. Bonus 1 – OpenShift Source-to-Image (S2I)

The first bonus demonstrates building the Angular frontend using OpenShift Source-to-Image (S2I).

- **Git branch:** `bonus-s2i`
- **BuildConfig:** `bonus-frontend-s2i`
- **ImageStream:** `bonus-frontend-s2i`
- **Builder image:** `openshift/nodejs:22-minimal-ubi9`

Custom S2I scripts (`assemble` and `run`) were added to install dependencies, build Angular in production mode, and serve the generated application.

**Build command:**

```bash
oc start-build bonus-frontend-s2i --follow
```

The S2I build completed successfully, producing the image `bonus-frontend-s2i:latest`.

## 14. Bonus 2 – OpenShift Pipelines (Tekton)

The second bonus demonstrates CI/CD automation using OpenShift Pipelines and Tekton.

- **Git branch:** `bonus-Pipe`
- **BuildConfig:** `bonus-pipeline-frontend-build`
- **ImageStream:** `bonus-pipeline-frontend`
- **Tekton Task:** `bonus-frontend-build-task`
- **Tekton Pipeline:** `bonus-frontend-pipeline`
- **PipelineRun:** `bonus-frontend-pipeline-run`

The Tekton Pipeline automatically triggers the OpenShift frontend build, monitors its progress, and reports the result.

**Execute the Pipeline:**

```bash
oc create -f openshift/pipelines/bonus-frontend-pipeline-run.yaml
```

**Verify execution:**

```bash
oc get pipelineruns.tekton.dev
oc get taskruns.tekton.dev
oc get builds
```

The PipelineRun and TaskRun completed successfully, and the frontend image was pushed to `bonus-pipeline-frontend:latest`.

Both bonus implementations use separate Git branches and OpenShift resources, preserving the original production deployment.

## 15. Repository

GitHub repository:

https://github.com/Menna010/Package-Tracking-Phase2

Docker Hub repositories:

- https://hub.docker.com/r/mennatallahahmed/package-tracking-database
- https://hub.docker.com/r/mennatallahahmed/package-tracking-backend
- https://hub.docker.com/r/mennatallahahmed/package-tracking-frontend
