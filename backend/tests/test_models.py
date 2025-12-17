"""
Tests for Core models.
"""

import pytest
from django.core.exceptions import ValidationError
from apps.core.models import Organization, Project, Task, TaskComment


@pytest.mark.django_db
class TestOrganizationModel:
    """Tests for Organization model."""
    
    def test_create_organization(self):
        """Test creating a basic organization."""
        org = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test@example.com"
        )
        assert org.name == "Test Org"
        assert org.slug == "test-org"
        assert org.is_active is True
    
    def test_auto_slug_generation(self):
        """Test that slug is auto-generated from name."""
        org = Organization(
            name="My Test Organization",
            contact_email="test@example.com"
        )
        org.save()
        assert org.slug == "my-test-organization"
    
    def test_unique_slug(self):
        """Test that duplicate slugs are handled."""
        org1 = Organization.objects.create(
            name="Test Org",
            slug="test-org",
            contact_email="test1@example.com"
        )
        org2 = Organization(
            name="Test Org",
            contact_email="test2@example.com"
        )
        org2.save()
        assert org2.slug.startswith("test-org")
        assert org2.slug != org1.slug
    
    def test_string_representation(self):
        """Test __str__ method."""
        org = Organization(name="Test Org")
        assert str(org) == "Test Org"


@pytest.mark.django_db
class TestProjectModel:
    """Tests for Project model."""
    
    def test_create_project(self, sample_organization):
        """Test creating a basic project."""
        project = Project.objects.create(
            organization=sample_organization,
            name="Test Project",
            status=Project.Status.ACTIVE
        )
        assert project.name == "Test Project"
        assert project.status == Project.Status.ACTIVE
        assert project.organization == sample_organization
    
    def test_task_count_property(self, sample_project):
        """Test task_count property."""
        assert sample_project.task_count == 0
        
        Task.objects.create(
            project=sample_project,
            title="Task 1",
            status=Task.Status.TODO
        )
        assert sample_project.task_count == 1
    
    def test_completion_rate(self, sample_project):
        """Test completion_rate property."""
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
        assert sample_project.completion_rate == 50.0
    
    def test_completion_rate_empty(self, sample_project):
        """Test completion_rate with no tasks."""
        assert sample_project.completion_rate == 0.0


@pytest.mark.django_db
class TestTaskModel:
    """Tests for Task model."""
    
    def test_create_task(self, sample_project):
        """Test creating a basic task."""
        task = Task.objects.create(
            project=sample_project,
            title="Test Task",
            status=Task.Status.TODO,
            priority=Task.Priority.HIGH
        )
        assert task.title == "Test Task"
        assert task.status == Task.Status.TODO
        assert task.priority == Task.Priority.HIGH
    
    def test_organization_property(self, sample_task):
        """Test organization property."""
        assert sample_task.organization == sample_task.project.organization
    
    def test_comment_count_property(self, sample_task):
        """Test comment_count property."""
        assert sample_task.comment_count == 0
        
        TaskComment.objects.create(
            task=sample_task,
            content="Test comment",
            author_email="test@example.com"
        )
        assert sample_task.comment_count == 1


@pytest.mark.django_db
class TestTaskCommentModel:
    """Tests for TaskComment model."""
    
    def test_create_comment(self, sample_task):
        """Test creating a basic comment."""
        comment = TaskComment.objects.create(
            task=sample_task,
            content="This is a comment",
            author_email="author@example.com"
        )
        assert comment.content == "This is a comment"
        assert comment.author_email == "author@example.com"
        assert comment.task == sample_task
    
    def test_organization_property(self, sample_comment):
        """Test organization property."""
        assert sample_comment.organization == sample_comment.task.project.organization
    
    def test_ordering(self, sample_task):
        """Test that comments are ordered by created_at."""
        comment1 = TaskComment.objects.create(
            task=sample_task,
            content="First",
            author_email="test@example.com"
        )
        comment2 = TaskComment.objects.create(
            task=sample_task,
            content="Second",
            author_email="test@example.com"
        )
        
        comments = list(TaskComment.objects.filter(task=sample_task))
        assert comments[0] == comment1
        assert comments[1] == comment2
