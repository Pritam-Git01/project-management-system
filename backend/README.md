# Backend - Project Management System

Django + GraphQL backend for the Project Management System.

## Architecture

```
backend/
├── config/              # Django project configuration
│   ├── settings.py      # Main settings
│   ├── urls.py          # URL routes
│   └── wsgi.py          # WSGI config
│
├── apps/
│   ├── core/            # Data models
│   │   ├── models.py    # Organization, Project, Task, TaskComment
│   │   └── admin.py     # Admin interface
│   │
│   └── graphql_api/     # GraphQL layer
│       ├── schema.py    # Combined schema
│       ├── types.py     # GraphQL types
│       ├── queries.py   # Read operations
│       ├── mutations.py # Write operations
│       └── middleware.py # Multi-tenancy
│
└── tests/               # Pytest tests
```

## Data Models

### Organization
- Multi-tenant container
- Has many Projects
- Identified by unique slug

### Project
- Belongs to Organization
- Has many Tasks
- Status: ACTIVE, COMPLETED, ON_HOLD, CANCELLED

### Task
- Belongs to Project
- Has many Comments
- Status: TODO, IN_PROGRESS, IN_REVIEW, DONE
- Priority: LOW, MEDIUM, HIGH, URGENT

### TaskComment
- Belongs to Task
- Contains content and author email

## GraphQL Schema

### Queries
- `organization(slug)` - Get single organization
- `organizations` - List all organizations
- `projects(organizationSlug)` - List projects
- `project(id)` - Get single project
- `tasks(projectId)` - List tasks
- `task(id)` - Get single task
- `taskComments(taskId)` - List comments
- `projectStatistics(projectId)` - Get stats

### Mutations
- `createOrganization`
- `updateOrganization`
- `createProject`
- `updateProject`
- `deleteProject`
- `createTask`
- `updateTask`
- `updateTaskStatus`
- `deleteTask`
- `createTaskComment`
- `updateTaskComment`
- `deleteTaskComment`

## Multi-Tenancy

Organization context is passed via:
1. `X-Organization-Slug` HTTP header
2. `organization_slug` query parameter
3. `organizationSlug` GraphQL variable

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| DEBUG | True | Debug mode |
| DJANGO_SECRET_KEY | - | Secret key |
| POSTGRES_DB | project_management | Database name |
| POSTGRES_USER | postgres | Database user |
| POSTGRES_PASSWORD | postgres | Database password |
| POSTGRES_HOST | db | Database host |
| POSTGRES_PORT | 5432 | Database port |
| CORS_ALLOWED_ORIGINS | localhost:3000 | CORS origins |

## Running Locally

```bash
# With Docker
docker-compose up backend db

# Without Docker
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

## Testing

```bash
# Run all tests
pytest

# With coverage
pytest --cov=apps

# Specific test file
pytest tests/test_models.py -v
```
