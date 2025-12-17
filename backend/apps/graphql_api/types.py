"""
GraphQL Type Definitions for Project Management System.

This module defines GraphQL object types that map to Django models:
- OrganizationType
- ProjectType
- TaskType
- TaskCommentType
- ProjectStatisticsType
"""

import graphene
from graphene_django import DjangoObjectType
from graphene_django.filter import DjangoFilterConnectionField
from apps.core.models import Organization, Project, Task, TaskComment


class OrganizationType(DjangoObjectType):
    """
    GraphQL type for Organization model.
    
    Provides access to organization data including
    nested projects.
    """
    
    class Meta:
        model = Organization
        fields = [
            'id', 'name', 'slug', 'contact_email', 'description',
            'is_active', 'created_at', 'updated_at', 'projects'
        ]
        filter_fields = {
            'name': ['exact', 'icontains'],
            'slug': ['exact'],
            'is_active': ['exact'],
        }
        interfaces = (graphene.relay.Node,)
    
    project_count = graphene.Int(description="Total number of projects")
    active_project_count = graphene.Int(description="Number of active projects")
    
    def resolve_project_count(self, info):
        return self.projects.count()
    
    def resolve_active_project_count(self, info):
        return self.projects.filter(status=Project.Status.ACTIVE).count()


class TaskCommentType(DjangoObjectType):
    """
    GraphQL type for TaskComment model.
    
    Represents comments on tasks.
    """
    
    class Meta:
        model = TaskComment
        fields = [
            'id', 'task', 'content', 'author_email',
            'created_at', 'updated_at'
        ]
        filter_fields = {
            'author_email': ['exact', 'icontains'],
        }
        interfaces = (graphene.relay.Node,)


class TaskType(DjangoObjectType):
    """
    GraphQL type for Task model.
    
    Represents tasks within projects with status,
    assignment, and comment information.
    """
    
    class Meta:
        model = Task
        fields = [
            'id', 'project', 'title', 'description', 'status',
            'priority', 'assignee_email', 'due_date',
            'created_at', 'updated_at', 'comments'
        ]
        filter_fields = {
            'status': ['exact'],
            'priority': ['exact'],
            'assignee_email': ['exact', 'icontains'],
            'title': ['exact', 'icontains'],
        }
        interfaces = (graphene.relay.Node,)
    
    comment_count = graphene.Int(description="Total number of comments")
    
    def resolve_comment_count(self, info):
        return self.comment_count


class ProjectStatisticsType(graphene.ObjectType):
    """
    GraphQL type for project statistics.
    
    Provides aggregated statistics about a project's tasks.
    """
    
    total_tasks = graphene.Int(description="Total number of tasks")
    completed_tasks = graphene.Int(description="Number of completed tasks")
    in_progress_tasks = graphene.Int(description="Number of in-progress tasks")
    todo_tasks = graphene.Int(description="Number of to-do tasks")
    completion_rate = graphene.Float(description="Completion rate percentage")
    
    # Task counts by priority
    high_priority_tasks = graphene.Int(description="Number of high priority tasks")
    urgent_tasks = graphene.Int(description="Number of urgent tasks")


class ProjectType(DjangoObjectType):
    """
    GraphQL type for Project model.
    
    Represents projects with nested tasks and
    computed statistics.
    """
    
    class Meta:
        model = Project
        fields = [
            'id', 'organization', 'name', 'description', 'status',
            'due_date', 'created_at', 'updated_at', 'tasks'
        ]
        filter_fields = {
            'status': ['exact'],
            'name': ['exact', 'icontains'],
            'due_date': ['exact', 'lte', 'gte'],
        }
        interfaces = (graphene.relay.Node,)
    
    task_count = graphene.Int(description="Total number of tasks")
    completed_task_count = graphene.Int(description="Number of completed tasks")
    completion_rate = graphene.Float(description="Completion rate percentage")
    statistics = graphene.Field(ProjectStatisticsType, description="Detailed project statistics")
    
    def resolve_task_count(self, info):
        return self.task_count
    
    def resolve_completed_task_count(self, info):
        return self.completed_task_count
    
    def resolve_completion_rate(self, info):
        return self.completion_rate
    
    def resolve_statistics(self, info):
        tasks = self.tasks.all()
        total = tasks.count()
        completed = tasks.filter(status=Task.Status.DONE).count()
        in_progress = tasks.filter(status=Task.Status.IN_PROGRESS).count()
        todo = tasks.filter(status=Task.Status.TODO).count()
        high_priority = tasks.filter(priority=Task.Priority.HIGH).count()
        urgent = tasks.filter(priority=Task.Priority.URGENT).count()
        
        return ProjectStatisticsType(
            total_tasks=total,
            completed_tasks=completed,
            in_progress_tasks=in_progress,
            todo_tasks=todo,
            completion_rate=round((completed / total) * 100, 2) if total > 0 else 0.0,
            high_priority_tasks=high_priority,
            urgent_tasks=urgent
        )


# Input types for mutations
class OrganizationInput(graphene.InputObjectType):
    """Input type for creating/updating organizations."""
    name = graphene.String(required=True)
    slug = graphene.String()
    contact_email = graphene.String(required=True)
    description = graphene.String()


class ProjectInput(graphene.InputObjectType):
    """Input type for creating/updating projects."""
    name = graphene.String(required=True)
    description = graphene.String()
    status = graphene.String()
    due_date = graphene.Date()


class TaskInput(graphene.InputObjectType):
    """Input type for creating/updating tasks."""
    title = graphene.String(required=True)
    description = graphene.String()
    status = graphene.String()
    priority = graphene.String()
    assignee_email = graphene.String()
    due_date = graphene.DateTime()


class TaskCommentInput(graphene.InputObjectType):
    """Input type for creating comments."""
    content = graphene.String(required=True)
    author_email = graphene.String(required=True)
