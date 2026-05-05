# Deployment Guide

## Scope

This document covers the minimum deployment workflow for `time_value`:

- Local Docker startup for validation
- Production environment preparation
- Single-server deployment with Docker Compose
- Go-live checks and rollback
- Production Compose and Nginx example files

## Services

The project contains four runtime services:

- `postgres`: PostgreSQL 15
- `redis`: Redis 7
- `backend`: Express API, default port `5000`
- `frontend`: Vite frontend, default port `5174` in Docker Compose

## Local Validation

### Prerequisites

- Docker
- Docker Compose
- `backend/.env`
- `frontend/.env`

### Required local environment files

Backend example:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/time_value
REDIS_URL=redis://localhost:6379
JWT_SECRET=replace-with-a-dev-secret
JWT_EXPIRES_IN=24h
DEEPSEEK_API_KEY=replace-with-a-real-key
```

Frontend example:

```env
VITE_API_BASE_URL=http://localhost:5000
```

### Start locally

```bash
docker-compose up --build
```

If startup fails because a local port is already in use, stop the conflicting local process first. The local stack expects these ports to be available:

- `5000` for backend
- `5174` for frontend
- `5432` for PostgreSQL
- `6379` for Redis

### Local checks

- Frontend: `http://localhost:5174`
- Backend health: `http://localhost:5000/health`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

The backend is healthy when `/health` returns `code: 0` and `database: connected`.

### Known local validation failure mode

If `docker-compose up --build` leaves containers in `created` state and reports a port bind error, the most likely cause is an existing local process already listening on `5000` or `5174`. Resolve the port conflict before retrying the stack.

## Production Preparation

### Secrets

Never commit production secrets into `docker-compose.yml` or source control.

At minimum, provide:

- `JWT_SECRET`
- `DEEPSEEK_API_KEY`
- production database credentials
- production Redis credentials if Redis is externalized

### Recommended production backend environment

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/time_value
REDIS_URL=redis://<host>:6379
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=24h
DEEPSEEK_API_KEY=<real-key>
CORS_ORIGIN=https://<your-domain>
```

### Recommended production frontend environment

```env
VITE_API_BASE_URL=https://<your-domain>
```

## Single-Server Deployment

This is the simplest supported production shape:

- one Linux server
- Docker and Docker Compose installed
- reverse proxy in front of frontend and backend
- managed domain and SSL certificate

Reference files in this repository:

- `docker-compose.prod.yml`
- `deploy/nginx.conf`
- `deploy/nginx.ssl.conf`
- `backend/.env.production.example`
- `.env.production.example`

### Server steps

1. Clone the repository onto the server.
2. Copy `backend/.env.production.example` to `backend/.env` and fill in real values.
3. Copy `.env.production.example` to `.env` and fill in real values:

```env
POSTGRES_USER=time_value
POSTGRES_PASSWORD=replace-with-a-strong-password
POSTGRES_DB=time_value
```

4. Create `frontend/.env.production` with the production API base URL.
5. Start the production stack:

```bash
docker-compose -f docker-compose.prod.yml --env-file .env up -d --build
```

6. Check container health and logs:

```bash
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs backend --tail=100
docker-compose -f docker-compose.prod.yml logs nginx --tail=100
```

7. Point your domain to the server and terminate SSL at Nginx or a load balancer.

## Reverse Proxy Notes

Recommended routing:

- `https://<your-domain>/` -> frontend static files
- `https://<your-domain>/api/` -> backend `http://127.0.0.1:5000/api/`
- `https://<your-domain>/health` -> backend `http://127.0.0.1:5000/health`

The repository includes both [`deploy/nginx.conf`](/D:/Project/time_value/deploy/nginx.conf:1) for plain HTTP and [`deploy/nginx.ssl.conf`](/D:/Project/time_value/deploy/nginx.ssl.conf:1) for HTTPS termination. For production, replace the example domain and mount real certificate files.

Make sure the proxy forwards:

- `Host`
- `X-Forwarded-For`
- `X-Forwarded-Proto`

## Go-Live Checklist

Before release:

- root `.env` exists and was created from `.env.production.example`
- `backend/.env` contains production secrets
- `backend/.env` was created from `backend/.env.production.example`
- `frontend/.env.production` points to the production API domain
- `docker-compose -f docker-compose.prod.yml --env-file .env up -d --build` succeeds
- `GET /health` returns success
- database schema is initialized
- frontend loads without mixed-content errors
- login, questionnaire, story generation, and publish flows pass smoke testing
- backend logs show no startup errors

## Smoke Checklist

- Frontend home page opens successfully
- `GET /health` returns `code: 0`
- Login succeeds with a valid test account
- Questionnaire list loads successfully
- Questionnaire submission succeeds
- Story generation succeeds for a completed questionnaire
- Story detail page loads successfully
- Publish flow succeeds without server error
- No repeated 5xx errors appear in backend logs

## Rollback

If the new release fails:

1. Stop the new backend container.
2. Re-deploy the previous known-good image or previous git revision.
3. Re-run the health check.
4. Re-run the core smoke tests.

Do not delete the database volume as part of rollback unless the rollback plan explicitly includes data recovery.

## Security Note

If a real API key was ever stored in a tracked local environment file, rotate it before any production use and replace the file contents with a non-secret placeholder.
