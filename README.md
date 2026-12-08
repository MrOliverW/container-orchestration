# Week 04: Containerization, Image Optimization & Orchestration

## 1. Architecture Overview
This project packages a lightweight Node.js (Express) web application into a hardened, multi-stage OCI container image and orchestrates it via Docker Compose.
- **Base Image:** `node:22.15-alpine3.21` (pinned version to ensure deterministic builds and minimal attack surface).
- **Build Strategy:** Two-stage `Dockerfile` separating dependency installation (`builder`) from the minimal runtime environment (`runtime`).
- **Orchestration Strategy:** Multi-replica `docker-compose.yml` configured with explicit CPU/memory limits, automated `/healthz` probes, and `restart: always` self-healing policies.

## 2. Prerequisites & Run Guide
- **Prerequisites:** Docker Engine / Docker Desktop with Docker Compose v2+

**Build the Image:**
```bash
docker compose build
















3. AI Disclosure & Prompt Appendix
AI Tool Used: Gemini

Initial Prompt Submitted:

"Act as a senior DevOps and cloud infrastructure architect. I need to containerize and orchestrate a lightweight web application (Node.js). The deliverable must include: 1. A production-ready Dockerfile (lightweight base image, multi-stage build, non-root user, health check endpoint /healthz). 2. An Orchestration Manifest (Docker Compose multi-replica web service with CPU/memory limits, health checks, restart policies, and an environment file .env). 3. Minimal Application Code with landing page, /healthz, and runtime metadata."

Audit & Manual Patches Applied:

Pinned Base Image: Replaced unpinned tags with explicit node:22.15-alpine3.21 to prevent unexpected breaking changes across builds.

Layer Caching Optimization: Enforced copying package*.json before server.js so npm install layers remain cached during application code edits.

Healthcheck Without Extra Binaries: Alpine lacks curl by default; instead of installing curl (which adds image bloat), the HEALTHCHECK uses Node's native fetch() API.

Dynamic Port Range Mapping: Configured "3001-3010:3000" in docker-compose.yml so scaling from 2 to 3+ replicas does not trigger host port conflicts.

4. QA Checklist Summary
[x] Image Build & Size: Built cleanly with zero warnings; final image size is ~135 MB (compared to >1.1 GB on node:latest).

[x] Non-Root Execution: Verified via docker top that node server.js executes under UID 1000 (node), not root.

[x] Endpoints: / returns 200 OK with container hostname; /healthz returns JSON health payload.

[x] Replica Scaling: Scaled cleanly from 2 to 3 healthy replicas via docker compose up -d --scale web=3.

[x] Self-Healing: Killed a running container via docker kill; Compose automatically restarted the container and restored healthy status.

[x] Browser DevTools: Verified 200 OK status codes, response headers, and zero console errors.