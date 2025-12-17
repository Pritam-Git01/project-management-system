#!/bin/bash

# Entrypoint script for the backend container
# Handles database migrations and initial setup

set -e

echo "========================================="
echo "Starting backend initialization..."
echo "========================================="

echo "Waiting for PostgreSQL to be ready..."

# Wait for PostgreSQL with timeout
MAX_RETRIES=30
RETRY_COUNT=0
while ! pg_isready -h "${POSTGRES_HOST:-db}" -p "${POSTGRES_PORT:-5432}" -U "${POSTGRES_USER:-postgres}" -q; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo "ERROR: PostgreSQL not ready after $MAX_RETRIES attempts"
        exit 1
    fi
    echo "PostgreSQL is unavailable - attempt $RETRY_COUNT/$MAX_RETRIES - sleeping"
    sleep 2
done

echo "PostgreSQL is ready!"

# Additional wait to ensure PostgreSQL is fully accepting connections
sleep 2

# Make migrations if needed
echo "========================================="
echo "Making migrations..."
echo "========================================="
python manage.py makemigrations --noinput || true

# Run database migrations
echo "========================================="
echo "Applying database migrations..."
echo "========================================="
python manage.py migrate --noinput

# Verify migrations applied
echo "========================================="
echo "Verifying migrations..."
echo "========================================="
python manage.py showmigrations

# Collect static files
echo "========================================="
echo "Collecting static files..."
echo "========================================="
python manage.py collectstatic --noinput --clear

# Create superuser if it doesn't exist
echo "========================================="
echo "Setting up superuser..."
echo "========================================="
python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print('Superuser created: admin / admin123')
else:
    print('Superuser already exists')
"

# Seed initial data
echo "========================================="
echo "Seeding initial data..."
echo "========================================="
python manage.py shell -c "
from apps.core.models import Organization, Project, Task

# Create demo organization if it doesn't exist
if not Organization.objects.filter(slug='demo').exists():
    org = Organization.objects.create(
        name='Demo Organization',
        slug='demo',
        contact_email='demo@example.com',
        description='A demo organization for testing'
    )
    
    # Create demo project
    project = Project.objects.create(
        organization=org,
        name='Demo Project',
        description='A demo project with sample tasks',
        status='ACTIVE'
    )
    
    # Create sample tasks
    Task.objects.create(
        project=project,
        title='Setup Development Environment',
        description='Install all required tools and dependencies',
        status='DONE',
        priority='HIGH'
    )
    Task.objects.create(
        project=project,
        title='Design Database Schema',
        description='Create the initial database models',
        status='DONE',
        priority='HIGH'
    )
    Task.objects.create(
        project=project,
        title='Implement GraphQL API',
        description='Create queries and mutations for all models',
        status='IN_PROGRESS',
        priority='MEDIUM'
    )
    Task.objects.create(
        project=project,
        title='Build Frontend Dashboard',
        description='Create React components for the dashboard',
        status='TODO',
        priority='MEDIUM'
    )
    Task.objects.create(
        project=project,
        title='Add Unit Tests',
        description='Write comprehensive tests for all components',
        status='TODO',
        priority='LOW'
    )
    
    print('Demo data created successfully!')
else:
    print('Demo organization already exists')
"

echo "========================================="
echo "Initialization complete!"
echo "========================================="
echo "Starting server..."
exec "$@"
