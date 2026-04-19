# ContextBase — The context your agents actually need.

ContextBase is a robust, production-ready markdown content management and distribution system engineered specifically for collaborative workspaces between humans and autonomous LLM agents. Built with Next.js 15, Prisma, and Tailwind CSS v4.

## 🚀 Key Features

- **Rich Markdown Editing**: GFM support, live syntax highlighting, table rendering, and task lists.
- **Dynamic Mermaid.js**: Natively type ` ```mermaid ` blocks and they will automatically render into interactive diagrams.
- **Projects & Workspaces**: Organize files hierarchically. 
- **Public Link Sharing**: One-click generate public URLs for projects or individual documents.
- **Analytics & Tracking**: Tracks view counts implicitly on all shared entities.
- **Theming**: Complete native dark mode integration with system-preference detection.
- **Fully Responsive**: Immersive, full-bleed reading experiences on mobile and desktop.
- **Secure Architecture**: NextAuth.js credentials, bcrypt hashing, and Prisma query protections.

---

## 🏗️ Local Development Setup

To test and build ContextBase locally, ensure you have Docker installed and Node v18+ running.

### 1. Environment Configuration

Copy the `.env.example` file to create your local `.env`.

```bash
cp .env.example .env
```

Ensure the following variables are correctly configured:
- `DATABASE_URL`: Ensure this points to a local or Dockerized Postgres instance.
- `NEXTAUTH_SECRET`: Generate a random string using `openssl rand -base64 32`.
- `NEXTAUTH_URL`: Typically `http://localhost:3000` for local dev.

### 2. Database Initialization

Fire up the local database using Docker Compose, map the Prisma schema, and seed it if desired.

```bash
# Start Postgres in the background
docker compose up db -d

# Push the schema
npx prisma db push
```

### 3. Run the Development Server

```bash
npm run dev
```

The app will be active at `http://localhost:3000`.

---

## 📦 Production Deployment (Standalone Docker)

ContextBase is optimized for multi-stage Docker builds. The provided `Dockerfile` leverages Next.js `standalone` mode, stripping out unnecessary development dependencies to achieve a dramatically smaller runtime image.

### Deploy Both Web App and Database Locally via Compose
To test the entire production infrastructure, use the orchestrated Compose command. This will build the Web Image, inject the `.env` variables natively, map identical bridge networks implicitly securely, and expose the web app at port 3000.

```bash
docker compose up --build -d
```

### Manual CI/CD Pipeline Build
If deploying to a managed container service (AWS ECS, Google Cloud Run), provide the arguments natively.
```bash
docker build -t contextbase-runner-app:latest .
```

---
> [!NOTE]
> Ensure the Next.js process has explicit access to `DATABASE_URL` instantiated inside the orchestration network configuration, as local definitions `localhost:5433` inside a standalone Docker container will fail unless overridden to point to the dedicated `db` container host context.
