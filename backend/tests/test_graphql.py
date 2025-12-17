"""
Tests for GraphQL API.
"""

import pytest
import json
from django.test import Client
from apps.core.models import Organization, Project, Task, TaskComment


@pytest.mark.django_db
class TestOrganizationQueries:
    """Tests for organization queries."""
    
    def test_query_organization(self, client, sample_organization):
        """Test querying a single organization."""
        query = '''
            query GetOrganization($slug: String!) {
                organization(slug: $slug) {
                    id
                    name
                    slug
                    contactEmail
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': query,
                'variables': {'slug': sample_organization.slug}
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert 'data' in data
        assert data['data']['organization']['name'] == sample_organization.name
    
    def test_query_organizations(self, client, sample_organization):
        """Test querying all organizations."""
        query = '''
            query {
                organizations {
                    id
                    name
                    slug
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({'query': query}),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert 'data' in data
        assert len(data['data']['organizations']) >= 1


@pytest.mark.django_db
class TestProjectQueries:
    """Tests for project queries."""
    
    def test_query_projects(self, client, sample_project):
        """Test querying projects for an organization."""
        query = '''
            query GetProjects($orgSlug: String!) {
                projects(organizationSlug: $orgSlug) {
                    id
                    name
                    status
                    taskCount
                    completionRate
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': query,
                'variables': {'orgSlug': sample_project.organization.slug}
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert 'data' in data
        assert len(data['data']['projects']) >= 1
        assert data['data']['projects'][0]['name'] == sample_project.name
    
    def test_query_project_statistics(self, client, sample_project):
        """Test querying project statistics."""
        # Create some tasks
        Task.objects.create(
            project=sample_project,
            title="Task 1",
            status=Task.Status.DONE
        )
        Task.objects.create(
            project=sample_project,
            title="Task 2",
            status=Task.Status.TODO
        )
        
        query = '''
            query GetStats($projectId: UUID!) {
                projectStatistics(projectId: $projectId) {
                    totalTasks
                    completedTasks
                    completionRate
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': query,
                'variables': {'projectId': str(sample_project.id)}
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert 'data' in data
        stats = data['data']['projectStatistics']
        assert stats['totalTasks'] == 2
        assert stats['completedTasks'] == 1
        assert stats['completionRate'] == 50.0


@pytest.mark.django_db
class TestTaskQueries:
    """Tests for task queries."""
    
    def test_query_tasks(self, client, sample_task):
        """Test querying tasks for a project."""
        query = '''
            query GetTasks($projectId: UUID!) {
                tasks(projectId: $projectId) {
                    id
                    title
                    status
                    priority
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': query,
                'variables': {'projectId': str(sample_task.project.id)}
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert 'data' in data
        assert len(data['data']['tasks']) >= 1


@pytest.mark.django_db
class TestMutations:
    """Tests for mutations."""
    
    def test_create_organization(self, client):
        """Test creating an organization."""
        mutation = '''
            mutation CreateOrg($input: OrganizationInput!) {
                createOrganization(input: $input) {
                    success
                    errors
                    organization {
                        id
                        name
                        slug
                    }
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'input': {
                        'name': 'New Organization',
                        'contactEmail': 'new@example.com'
                    }
                }
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert data['data']['createOrganization']['success'] is True
        assert data['data']['createOrganization']['organization']['name'] == 'New Organization'
    
    def test_create_project(self, client, sample_organization):
        """Test creating a project."""
        mutation = '''
            mutation CreateProject($orgSlug: String!, $input: ProjectInput!) {
                createProject(organizationSlug: $orgSlug, input: $input) {
                    success
                    errors
                    project {
                        id
                        name
                        status
                    }
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'orgSlug': sample_organization.slug,
                    'input': {
                        'name': 'New Project',
                        'description': 'A new test project',
                        'status': 'ACTIVE'
                    }
                }
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert data['data']['createProject']['success'] is True
        assert data['data']['createProject']['project']['name'] == 'New Project'
    
    def test_create_task(self, client, sample_project):
        """Test creating a task."""
        mutation = '''
            mutation CreateTask($projectId: UUID!, $input: TaskInput!) {
                createTask(projectId: $projectId, input: $input) {
                    success
                    errors
                    task {
                        id
                        title
                        status
                    }
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'projectId': str(sample_project.id),
                    'input': {
                        'title': 'New Task',
                        'description': 'A new test task',
                        'status': 'TODO',
                        'priority': 'HIGH'
                    }
                }
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert data['data']['createTask']['success'] is True
        assert data['data']['createTask']['task']['title'] == 'New Task'
    
    def test_update_task_status(self, client, sample_task):
        """Test updating task status."""
        mutation = '''
            mutation UpdateStatus($id: UUID!, $status: String!) {
                updateTaskStatus(id: $id, status: $status) {
                    success
                    errors
                    task {
                        id
                        status
                    }
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'id': str(sample_task.id),
                    'status': 'IN_PROGRESS'
                }
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert data['data']['updateTaskStatus']['success'] is True
        assert data['data']['updateTaskStatus']['task']['status'] == 'IN_PROGRESS'
    
    def test_create_task_comment(self, client, sample_task):
        """Test creating a task comment."""
        mutation = '''
            mutation CreateComment($taskId: UUID!, $input: TaskCommentInput!) {
                createTaskComment(taskId: $taskId, input: $input) {
                    success
                    errors
                    comment {
                        id
                        content
                        authorEmail
                    }
                }
            }
        '''
        response = client.post(
            '/graphql/',
            json.dumps({
                'query': mutation,
                'variables': {
                    'taskId': str(sample_task.id),
                    'input': {
                        'content': 'This is a test comment',
                        'authorEmail': 'commenter@example.com'
                    }
                }
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.content)
        assert data['data']['createTaskComment']['success'] is True
        assert data['data']['createTaskComment']['comment']['content'] == 'This is a test comment'
