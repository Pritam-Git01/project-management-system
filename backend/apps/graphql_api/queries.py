"""
GraphQL Queries for Project Management System.

This module defines all GraphQL queries for:
- Organizations
- Projects (with organization isolation)
- Tasks
- Task Comments
- Statistics
"""

import graphene
from graphene_django.filter import DjangoFilterConnectionField
from django.db.models import Count, Q

from apps.core.models import Organization, Project, Task, TaskComment
from .types import (
    OrganizationType, ProjectType, TaskType, TaskCommentType,
    ProjectStatisticsType
)
from .middleware import get_organization_from_context


class Query(graphene.ObjectType):
    """Root Query type containing all available queries."""
    
    # Organization queries
    organization = graphene.Field(
        OrganizationType,
        slug=graphene.String(required=True),
        description="Get a single organization by slug"
    )
    organizations = graphene.List(
        OrganizationType,
        description="List all active organizations"
    )
    
    # Project queries (organization-scoped)
    project = graphene.Field(
        ProjectType,
        id=graphene.UUID(required=True),
        description="Get a single project by ID (requires organization context)"
    )
    projects = graphene.List(
        ProjectType,
        organization_slug=graphene.String(required=True),
        status=graphene.String(),
        search=graphene.String(),
        description="List projects for an organization"
    )
    
    # Task queries
    task = graphene.Field(
        TaskType,
        id=graphene.UUID(required=True),
        description="Get a single task by ID"
    )
    tasks = graphene.List(
        TaskType,
        project_id=graphene.UUID(required=True),
        status=graphene.String(),
        priority=graphene.String(),
        assignee_email=graphene.String(),
        search=graphene.String(),
        description="List tasks for a project"
    )
    
    # Task comment queries
    task_comments = graphene.List(
        TaskCommentType,
        task_id=graphene.UUID(required=True),
        description="List comments for a task"
    )
    
    # Statistics queries
    project_statistics = graphene.Field(
        ProjectStatisticsType,
        project_id=graphene.UUID(required=True),
        description="Get detailed statistics for a project"
    )
    
    organization_statistics = graphene.Field(
        graphene.JSONString,
        organization_slug=graphene.String(required=True),
        description="Get statistics for an organization"
    )
    
    # Organization Resolver
    def resolve_organization(root, info, slug):
        """Resolve a single organization by slug."""
        try:
            return Organization.objects.get(slug=slug, is_active=True)
        except Organization.DoesNotExist:
            return None
    
    def resolve_organizations(root, info):
        """Resolve all active organizations."""
        return Organization.objects.filter(is_active=True)
    
    # Project Resolvers
    def resolve_project(root, info, id):
        """
        Resolve a single project by ID.
        
        Ensures organization isolation if context is set.
        """
        org = get_organization_from_context(info)
        queryset = Project.objects.all()
        
        if org:
            queryset = queryset.filter(organization=org)
        
        try:
            return queryset.get(id=id)
        except Project.DoesNotExist:
            return None
    
    def resolve_projects(root, info, organization_slug, status=None, search=None):
        """
        Resolve projects for an organization.
        
        Args:
            organization_slug: Required organization identifier
            status: Optional status filter
            search: Optional search term for name/description
        """
        try:
            organization = Organization.objects.get(
                slug=organization_slug,
                is_active=True
            )
        except Organization.DoesNotExist:
            return []
        
        queryset = Project.objects.filter(organization=organization)
        
        # Apply status filter
        if status:
            queryset = queryset.filter(status=status)
        
        # Apply search filter
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset.order_by('-created_at')
    
    # Task Resolvers
    def resolve_task(root, info, id):
        """Resolve a single task by ID."""
        org = get_organization_from_context(info)
        queryset = Task.objects.all()
        
        if org:
            queryset = queryset.filter(project__organization=org)
        
        try:
            return queryset.get(id=id)
        except Task.DoesNotExist:
            return None
    
    def resolve_tasks(root, info, project_id, status=None, priority=None, 
                      assignee_email=None, search=None):
        """
        Resolve tasks for a project.
        
        Args:
            project_id: Required project identifier
            status: Optional status filter
            priority: Optional priority filter
            assignee_email: Optional assignee filter
            search: Optional search term for title/description
        """
        org = get_organization_from_context(info)
        
        try:
            project = Project.objects.get(id=project_id)
            
            # Verify organization access if context is set
            if org and project.organization != org:
                return []
                
        except Project.DoesNotExist:
            return []
        
        queryset = Task.objects.filter(project=project)
        
        # Apply filters
        if status:
            queryset = queryset.filter(status=status)
        if priority:
            queryset = queryset.filter(priority=priority)
        if assignee_email:
            queryset = queryset.filter(assignee_email__icontains=assignee_email)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset.order_by('-created_at')
    
    # Task Comment Resolvers
    def resolve_task_comments(root, info, task_id):
        """Resolve comments for a task."""
        org = get_organization_from_context(info)
        
        try:
            task = Task.objects.get(id=task_id)
            
            # Verify organization access if context is set
            if org and task.project.organization != org:
                return []
                
        except Task.DoesNotExist:
            return []
        
        return TaskComment.objects.filter(task=task).order_by('created_at')
    
    # Statistics Resolvers
    def resolve_project_statistics(root, info, project_id):
        """Resolve detailed statistics for a project."""
        org = get_organization_from_context(info)
        
        try:
            project = Project.objects.get(id=project_id)
            
            # Verify organization access if context is set
            if org and project.organization != org:
                return None
                
        except Project.DoesNotExist:
            return None
        
        tasks = project.tasks.all()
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
    
    def resolve_organization_statistics(root, info, organization_slug):
        """Resolve aggregated statistics for an organization."""
        try:
            organization = Organization.objects.get(
                slug=organization_slug,
                is_active=True
            )
        except Organization.DoesNotExist:
            return None
        
        projects = organization.projects.all()
        total_projects = projects.count()
        active_projects = projects.filter(status=Project.Status.ACTIVE).count()
        completed_projects = projects.filter(status=Project.Status.COMPLETED).count()
        
        # Aggregate task statistics
        tasks = Task.objects.filter(project__organization=organization)
        total_tasks = tasks.count()
        completed_tasks = tasks.filter(status=Task.Status.DONE).count()
        
        return {
            'organization': {
                'id': str(organization.id),
                'name': organization.name,
                'slug': organization.slug
            },
            'projects': {
                'total': total_projects,
                'active': active_projects,
                'completed': completed_projects,
                'on_hold': projects.filter(status=Project.Status.ON_HOLD).count()
            },
            'tasks': {
                'total': total_tasks,
                'completed': completed_tasks,
                'in_progress': tasks.filter(status=Task.Status.IN_PROGRESS).count(),
                'todo': tasks.filter(status=Task.Status.TODO).count(),
                'completion_rate': round((completed_tasks / total_tasks) * 100, 2) if total_tasks > 0 else 0.0
            }
        }
