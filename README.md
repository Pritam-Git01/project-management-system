# Project Management System

A full-stack multi-tenant project management application built with Django, GraphQL, Next.js, and PostgreSQL. This project demonstrates a complete production-ready setup with organization-based data isolation, real-time task management, and a modern React frontend.

![Tech Stack](https://img.shields.io/badge/Django-4.2-green) ![Tech Stack](https://img.shields.io/badge/Next.js-14-black) ![Tech Stack](https://img.shields.io/badge/GraphQL-Graphene-pink) ![Tech Stack](https://img.shields.io/badge/PostgreSQL-15-blue)

## About The Project

This is a **multi-tenant project management tool** where multiple organizations can manage their projects and tasks independently. Each organization has complete data isolation - they can only see and manage their own projects, tasks, and comments.

### What You Can Do

- **Create Organizations** - Set up separate workspaces for different teams or companies
- **Manage Projects** - Track project progress with status updates and due dates
- **Handle Tasks** - Create, assign, prioritize, and track tasks through their lifecycle
- **Collaborate** - Add comments to tasks for team discussions
- **Visualize Work** - Switch between list view and Kanban board for task management
- **Track Progress** - View statistics and completion rates at project and organization level

### User Flow
```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Select/Create  │────▶│  View Projects  │────▶│  Project Detail │
│  Organization   │     │  Dashboard      │     │  + Tasks        │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                                        │
                        ┌─────────────────┐             │
                        │  Task Detail    │◀────────────┘
                        │  + Comments     │
                        └─────────────────┘
```

1. **Landing Page** → Select an existing organization or create a new one
2. **Dashboard** → View organization statistics, active projects, and quick actions
3. **Projects List** → Browse all projects with filtering by status and search
4. **Project Detail** → View project info, statistics, and all tasks (list or Kanban view)
5. **Task Management** → Create/edit tasks, change status via drag-drop, set priorities
6. **Task Detail** → View full task info, update status, add comments

### Data Model
```
Organization (tenant)
    └── Project
            └── Task
                  └── Comment
```

- **Organization**: The top-level tenant. All data is scoped to an organization.
- **Project**: Belongs to one organization. Has status (Active, Completed, On Hold, Cancelled).
- **Task**: Belongs to one project. Has status, priority, assignee, and due date.
- **Comment**: Belongs to one task. Enables team collaboration.

## Features

- **Multi-tenancy** - Organization-based data isolation
- **Projects** - Create, update, delete with status tracking
- **Tasks** - Full task management with priorities, assignees, and due dates
- **Kanban Board** - Drag-and-drop task management
- **Comments** - Collaborative task discussions
- **Statistics** - Project and organization-level analytics
- **Responsive Design** - Works on desktop and mobile devices

## Screenshots

| Dashboard | Project Detail | Kanban Board |
|-----------|----------------|--------------|
| Organization overview with stats | Project info with task list | Drag-and-drop task management |

> Add your screenshots here after running the application

## Architecture
```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│                  │     │                  │     │                  │
│   Next.js App    │────▶│   GraphQL API    │────▶│   PostgreSQL     │
│   (Frontend)     │     │   (Django)       │     │   (Database)     │
│                  │     │                  │     │                  │
│   Port: 3000     │     │   Port: 8000     │     │   Port: 5432     │
└──────────────────┘     └──────────────────┘     └──────────────────┘
        │                        │
        │                        │
   Apollo Client            Graphene-Django
   Zustand State            Multi-tenant Middleware
   shadcn/ui                UUID Primary Keys
```

### How Multi-Tenancy Works

1. User selects an organization on the landing page
2. Organization slug is stored in Zustand (persisted to localStorage)
3. Apollo Client sends `X-Organization-Slug` header with every GraphQL request
4. Django middleware extracts the header and filters all queries by organization
5. Each organization only sees their own data

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| State | Zustand, Apollo Client |
| API | GraphQL (Graphene-Django) |
| Backend | Django 4.2, Python 3.11 |
| Database | PostgreSQL 15 |
| Container | Docker, Docker Compose |

## Project Structure
```
project-management/
├── frontend/                # Next.js application
│   ├── src/
│   │   ├── app/             # Pages (App Router)
│   │   ├── components/      # React components
│   │   ├── lib/             # GraphQL queries, utilities
│   │   ├── stores/          # Zustand state
│   │   └── types/           # TypeScript types
│   └── Dockerfile
│
├── backend/                 # Django application
│   ├── apps/
│   │   ├── core/            # Models (Organization, Project, Task, Comment)
│   │   └── graphql_api/     # GraphQL schema, queries, mutations
│   ├── config/              # Django settings
│   └── Dockerfile
│
└── docker-compose.yml
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local frontend development)
- Python 3.11+ (for local backend development)

### Run with Docker (Recommended)
```bash
# Clone and navigate to project
cd project-management

# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# GraphQL Playground: http://localhost:8000/graphql/
# Admin: http://localhost:8000/admin/ (admin / admin123)
```

### Stop Services
```bash
# Stop containers
docker-compose down

# Stop and clear database
docker-compose down -v
```

### What to Expect

When you first run the application:

1. **Demo Data** - A demo organization with sample project and tasks is automatically created
2. **Admin Access** - Login to Django admin at `/admin` with `admin` / `admin123`
3. **GraphQL Playground** - Test queries at `/graphql/` with interactive documentation
4. **Frontend** - Select "Demo Organization" to explore the features

## Local Development Setup

### Backend
```bash
# 1. Start PostgreSQL (using Docker)
docker run -d \
  --name pm_postgres \
  -e POSTGRES_DB=project_management \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:15-alpine

# 2. Setup Python environment
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# 3. Configure environment
export DEBUG=True
export DJANGO_SECRET_KEY=your-secret-key
export POSTGRES_DB=project_management
export POSTGRES_USER=postgres
export POSTGRES_PASSWORD=postgres
export POSTGRES_HOST=localhost
export POSTGRES_PORT=5432

# 4. Run migrations and start server
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 0.0.0.0:8000
```

### Frontend
```bash
# 1. Install dependencies
cd frontend
npm install

# 2. Add shadcn/ui components
npx shadcn-ui@latest add button input textarea select dialog dropdown-menu toast progress separator tabs avatar badge card

# 3. Configure environment
echo "NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8000/graphql/" > .env.local

# 4. Start development server
npm run dev
```

## API Overview

### GraphQL Endpoint
```
POST http://localhost:8000/graphql/
```

### Sample Queries
```graphql
# Get all organizations
query {
  organizations {
    id
    name
    slug
    projectCount
  }
}

# Get projects
query GetProjects($orgSlug: String!) {
  projects(organizationSlug: $orgSlug) {
    id
    name
    status
    taskCount
    completionRate
  }
}

# Get tasks (uses Relay connection)
query GetTasks($projectId: UUID!) {
  tasks(projectId: $projectId) {
    edges {
      node {
        id
        title
        status
        priority
      }
    }
  }
}
```

### Sample Mutations
```graphql
# Create project
mutation CreateProject($orgSlug: String!, $input: ProjectInput!) {
  createProject(organizationSlug: $orgSlug, input: $input) {
    success
    project { id name }
  }
}

# Create task
mutation CreateTask($projectId: UUID!, $input: TaskInput!) {
  createTask(projectId: $projectId, input: $input) {
    success
    task { id title }
  }
}

# Update task status
mutation UpdateTaskStatus($id: UUID!, $status: String!) {
  updateTaskStatus(id: $id, status: $status) {
    success
    task { id status }
  }
}
```

### Enums

| Type | Values |
|------|--------|
| Project Status | `ACTIVE`, `COMPLETED`, `ON_HOLD`, `CANCELLED` |
| Task Status | `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE` |
| Task Priority | `LOW`, `MEDIUM`, `HIGH`, `URGENT` |

## Running Tests
```bash
# Backend tests
cd backend
pytest

# With coverage
pytest --cov=apps
```

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| UUID Primary Keys | Better security, no ID enumeration |
| GraphQL | Flexible data fetching, single endpoint |
| Relay Connections | Standardized pagination pattern |
| Zustand | Lightweight state management |
| Multi-tenancy via middleware | Simple organization-based isolation |

## Environment Variables

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `DEBUG` | Enable debug mode | `False` |
| `DJANGO_SECRET_KEY` | Django secret key | Required |
| `POSTGRES_DB` | Database name | `project_management` |
| `POSTGRES_USER` | Database user | `postgres` |
| `POSTGRES_PASSWORD` | Database password | `postgres` |
| `POSTGRES_HOST` | Database host | `db` |
| `POSTGRES_PORT` | Database port | `5432` |

### Frontend

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_GRAPHQL_URL` | GraphQL API URL | `http://localhost:8000/graphql/` |

## License

MIT
