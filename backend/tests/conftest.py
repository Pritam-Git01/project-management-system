"""
Pytest configuration and fixtures for Project Management System tests.
"""

import pytest
from django.test import RequestFactory
from graphene_django.utils.testing import graphql_query
from apps.core.models import Organization, Project, Task, TaskComment


@pytest.fixture
def request_factory():
    """Provide Django RequestFactory."""
    return RequestFactory()


@pytest.fixture
def sample_organization(db):
    """Create a sample organization for testing."""
    return Organization.objects.create(
        name="Test Organization",
        slug="test-org",
        contact_email="test@example.com",
        description="A test organization"
    )


@pytest.fixture
def sample_project(db, sample_organization):
    """Create a sample project for testing."""
    return Project.objects.create(
        organization=sample_organization,
        name="Test Project",
        description="A test project",
        status=Project.Status.ACTIVE
    )


@pytest.fixture
def sample_task(db, sample_project):
    """Create a sample task for testing."""
    return Task.objects.create(
        project=sample_project,
        title="Test Task",
        description="A test task",
        status=Task.Status.TODO,
        priority=Task.Priority.MEDIUM,
        assignee_email="assignee@example.com"
    )


@pytest.fixture
def sample_comment(db, sample_task):
    """Create a sample comment for testing."""
    return TaskComment.objects.create(
        task=sample_task,
        content="This is a test comment",
        author_email="author@example.com"
    )


@pytest.fixture
def graphql_client(client):
    """Provide a function to execute GraphQL queries."""
    def execute(query, variables=None, headers=None):
        return graphql_query(
            query,
            variables=variables,
            client=client,
            graphql_url='/graphql/'
        )
    return execute
