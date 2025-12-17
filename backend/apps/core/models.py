"""
Core Models for Project Management System.

This module contains the main data models:
- Organization: Multi-tenant organization entity
- Project: Projects belonging to organizations
- Task: Tasks within projects
- TaskComment: Comments on tasks
"""

from django.db import models
from django.utils.text import slugify
from django.core.validators import EmailValidator
import uuid


class TimeStampedModel(models.Model):
    """
    Abstract base model that provides self-updating
    created_at and updated_at fields.
    """
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        abstract = True


class Organization(TimeStampedModel):
    """
    Organization model for multi-tenancy support.
    
    Each organization has isolated data - projects, tasks, etc.
    are scoped to their respective organizations.
    
    Attributes:
        id: UUID primary key for better security
        name: Display name of the organization
        slug: URL-safe unique identifier
        contact_email: Primary contact email
        is_active: Whether the organization is active
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    contact_email = models.EmailField(validators=[EmailValidator()])
    description = models.TextField(blank=True, default='')
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['name']
        verbose_name = 'Organization'
        verbose_name_plural = 'Organizations'
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        """Auto-generate slug from name if not provided."""
        if not self.slug:
            self.slug = slugify(self.name)
            # Ensure uniqueness
            original_slug = self.slug
            counter = 1
            while Organization.objects.filter(slug=self.slug).exclude(pk=self.pk).exists():
                self.slug = f"{original_slug}-{counter}"
                counter += 1
        super().save(*args, **kwargs)


class Project(TimeStampedModel):
    """
    Project model - belongs to an Organization.
    
    Projects are the main containers for tasks and represent
    a body of work within an organization.
    
    Attributes:
        organization: Foreign key to parent organization
        name: Project name
        description: Detailed project description
        status: Current project status
        due_date: Optional project deadline
    """
    
    class Status(models.TextChoices):
        """Project status choices."""
        ACTIVE = 'ACTIVE', 'Active'
        COMPLETED = 'COMPLETED', 'Completed'
        ON_HOLD = 'ON_HOLD', 'On Hold'
        CANCELLED = 'CANCELLED', 'Cancelled'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='projects',
        db_index=True
    )
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True
    )
    due_date = models.DateField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Project'
        verbose_name_plural = 'Projects'
        # Ensure project names are unique within an organization
        constraints = [
            models.UniqueConstraint(
                fields=['organization', 'name'],
                name='unique_project_name_per_org'
            )
        ]
    
    def __str__(self):
        return f"{self.name} ({self.organization.name})"
    
    @property
    def task_count(self):
        """Return total number of tasks."""
        return self.tasks.count()
    
    @property
    def completed_task_count(self):
        """Return number of completed tasks."""
        return self.tasks.filter(status=Task.Status.DONE).count()
    
    @property
    def completion_rate(self):
        """Return completion rate as percentage."""
        total = self.task_count
        if total == 0:
            return 0.0
        return round((self.completed_task_count / total) * 100, 2)


class Task(TimeStampedModel):
    """
    Task model - belongs to a Project.
    
    Tasks represent individual work items within a project.
    
    Attributes:
        project: Foreign key to parent project
        title: Task title
        description: Detailed task description
        status: Current task status
        assignee_email: Email of assigned person
        due_date: Optional task deadline
        priority: Task priority level
    """
    
    class Status(models.TextChoices):
        """Task status choices."""
        TODO = 'TODO', 'To Do'
        IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
        IN_REVIEW = 'IN_REVIEW', 'In Review'
        DONE = 'DONE', 'Done'
    
    class Priority(models.TextChoices):
        """Task priority choices."""
        LOW = 'LOW', 'Low'
        MEDIUM = 'MEDIUM', 'Medium'
        HIGH = 'HIGH', 'High'
        URGENT = 'URGENT', 'Urgent'
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='tasks',
        db_index=True
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.TODO,
        db_index=True
    )
    priority = models.CharField(
        max_length=20,
        choices=Priority.choices,
        default=Priority.MEDIUM
    )
    assignee_email = models.EmailField(blank=True, default='')
    due_date = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Task'
        verbose_name_plural = 'Tasks'
    
    def __str__(self):
        return f"{self.title} ({self.project.name})"
    
    @property
    def organization(self):
        """Get the organization this task belongs to."""
        return self.project.organization
    
    @property
    def comment_count(self):
        """Return total number of comments."""
        return self.comments.count()


class TaskComment(TimeStampedModel):
    """
    TaskComment model - comments on tasks.
    
    Allows team members to discuss tasks through comments.
    
    Attributes:
        task: Foreign key to parent task
        content: Comment text content
        author_email: Email of comment author
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='comments',
        db_index=True
    )
    content = models.TextField()
    author_email = models.EmailField(validators=[EmailValidator()])
    
    class Meta:
        ordering = ['created_at']
        verbose_name = 'Task Comment'
        verbose_name_plural = 'Task Comments'
    
    def __str__(self):
        return f"Comment by {self.author_email} on {self.task.title}"
    
    @property
    def organization(self):
        """Get the organization this comment belongs to."""
        return self.task.project.organization
