"""
GraphQL Mutations for Project Management System.

This module defines all GraphQL mutations for:
- Creating/Updating Organizations
- Creating/Updating/Deleting Projects
- Creating/Updating/Deleting Tasks
- Creating/Deleting Task Comments
"""

import graphene
from django.core.exceptions import ValidationError
from django.db import IntegrityError

from apps.core.models import Organization, Project, Task, TaskComment
from .types import (
    OrganizationType, ProjectType, TaskType, TaskCommentType,
    OrganizationInput, ProjectInput, TaskInput, TaskCommentInput
)
from .middleware import get_organization_from_context


# ============================================
# Organization Mutations
# ============================================

class CreateOrganization(graphene.Mutation):
    """Mutation to create a new organization."""
    
    class Arguments:
        input = OrganizationInput(required=True)
    
    organization = graphene.Field(OrganizationType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, input):
        errors = []
        
        try:
            organization = Organization(
                name=input.name,
                contact_email=input.contact_email,
                description=input.description or '',
            )
            
            # Set slug if provided
            if input.slug:
                organization.slug = input.slug
            
            organization.full_clean()
            organization.save()
            
            return CreateOrganization(
                organization=organization,
                success=True,
                errors=[]
            )
            
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except IntegrityError as e:
            errors = [f"Organization with this slug already exists"]
        except Exception as e:
            errors = [str(e)]
        
        return CreateOrganization(
            organization=None,
            success=False,
            errors=errors
        )


class UpdateOrganization(graphene.Mutation):
    """Mutation to update an existing organization."""
    
    class Arguments:
        slug = graphene.String(required=True)
        input = OrganizationInput(required=True)
    
    organization = graphene.Field(OrganizationType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, slug, input):
        errors = []
        
        try:
            organization = Organization.objects.get(slug=slug)
            
            organization.name = input.name
            organization.contact_email = input.contact_email
            
            if input.description is not None:
                organization.description = input.description
            
            organization.full_clean()
            organization.save()
            
            return UpdateOrganization(
                organization=organization,
                success=True,
                errors=[]
            )
            
        except Organization.DoesNotExist:
            errors = ["Organization not found"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except Exception as e:
            errors = [str(e)]
        
        return UpdateOrganization(
            organization=None,
            success=False,
            errors=errors
        )


# ============================================
# Project Mutations
# ============================================

class CreateProject(graphene.Mutation):
    """Mutation to create a new project within an organization."""
    
    class Arguments:
        organization_slug = graphene.String(required=True)
        input = ProjectInput(required=True)
    
    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, organization_slug, input):
        errors = []
        
        try:
            organization = Organization.objects.get(
                slug=organization_slug,
                is_active=True
            )
            
            project = Project(
                organization=organization,
                name=input.name,
                description=input.description or '',
                status=input.status or Project.Status.ACTIVE,
                due_date=input.due_date
            )
            
            project.full_clean()
            project.save()
            
            return CreateProject(
                project=project,
                success=True,
                errors=[]
            )
            
        except Organization.DoesNotExist:
            errors = ["Organization not found or inactive"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except IntegrityError:
            errors = ["A project with this name already exists in this organization"]
        except Exception as e:
            errors = [str(e)]
        
        return CreateProject(
            project=None,
            success=False,
            errors=errors
        )


class UpdateProject(graphene.Mutation):
    """Mutation to update an existing project."""
    
    class Arguments:
        id = graphene.UUID(required=True)
        input = ProjectInput(required=True)
    
    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id, input):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = Project.objects.all()
            if org:
                queryset = queryset.filter(organization=org)
            
            project = queryset.get(id=id)
            
            project.name = input.name
            
            if input.description is not None:
                project.description = input.description
            if input.status:
                project.status = input.status
            if input.due_date is not None:
                project.due_date = input.due_date
            
            project.full_clean()
            project.save()
            
            return UpdateProject(
                project=project,
                success=True,
                errors=[]
            )
            
        except Project.DoesNotExist:
            errors = ["Project not found"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except IntegrityError:
            errors = ["A project with this name already exists in this organization"]
        except Exception as e:
            errors = [str(e)]
        
        return UpdateProject(
            project=None,
            success=False,
            errors=errors
        )


class DeleteProject(graphene.Mutation):
    """Mutation to delete a project."""
    
    class Arguments:
        id = graphene.UUID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = Project.objects.all()
            if org:
                queryset = queryset.filter(organization=org)
            
            project = queryset.get(id=id)
            project.delete()
            
            return DeleteProject(success=True, errors=[])
            
        except Project.DoesNotExist:
            errors = ["Project not found"]
        except Exception as e:
            errors = [str(e)]
        
        return DeleteProject(success=False, errors=errors)


# ============================================
# Task Mutations
# ============================================

class CreateTask(graphene.Mutation):
    """Mutation to create a new task within a project."""
    
    class Arguments:
        project_id = graphene.UUID(required=True)
        input = TaskInput(required=True)
    
    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, project_id, input):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = Project.objects.all()
            if org:
                queryset = queryset.filter(organization=org)
            
            project = queryset.get(id=project_id)
            
            task = Task(
                project=project,
                title=input.title,
                description=input.description or '',
                status=input.status or Task.Status.TODO,
                priority=input.priority or Task.Priority.MEDIUM,
                assignee_email=input.assignee_email or '',
                due_date=input.due_date
            )
            
            task.full_clean()
            task.save()
            
            return CreateTask(
                task=task,
                success=True,
                errors=[]
            )
            
        except Project.DoesNotExist:
            errors = ["Project not found"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except Exception as e:
            errors = [str(e)]
        
        return CreateTask(
            task=None,
            success=False,
            errors=errors
        )


class UpdateTask(graphene.Mutation):
    """Mutation to update an existing task."""
    
    class Arguments:
        id = graphene.UUID(required=True)
        input = TaskInput(required=True)
    
    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id, input):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = Task.objects.all()
            if org:
                queryset = queryset.filter(project__organization=org)
            
            task = queryset.get(id=id)
            
            task.title = input.title
            
            if input.description is not None:
                task.description = input.description
            if input.status:
                task.status = input.status
            if input.priority:
                task.priority = input.priority
            if input.assignee_email is not None:
                task.assignee_email = input.assignee_email
            if input.due_date is not None:
                task.due_date = input.due_date
            
            task.full_clean()
            task.save()
            
            return UpdateTask(
                task=task,
                success=True,
                errors=[]
            )
            
        except Task.DoesNotExist:
            errors = ["Task not found"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except Exception as e:
            errors = [str(e)]
        
        return UpdateTask(
            task=None,
            success=False,
            errors=errors
        )


class UpdateTaskStatus(graphene.Mutation):
    """Mutation to quickly update just the task status."""
    
    class Arguments:
        id = graphene.UUID(required=True)
        status = graphene.String(required=True)
    
    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id, status):
        errors = []
        org = get_organization_from_context(info)
        
        # Validate status value
        valid_statuses = [choice[0] for choice in Task.Status.choices]
        if status not in valid_statuses:
            return UpdateTaskStatus(
                task=None,
                success=False,
                errors=[f"Invalid status. Must be one of: {', '.join(valid_statuses)}"]
            )
        
        try:
            queryset = Task.objects.all()
            if org:
                queryset = queryset.filter(project__organization=org)
            
            task = queryset.get(id=id)
            task.status = status
            task.save()
            
            return UpdateTaskStatus(
                task=task,
                success=True,
                errors=[]
            )
            
        except Task.DoesNotExist:
            errors = ["Task not found"]
        except Exception as e:
            errors = [str(e)]
        
        return UpdateTaskStatus(
            task=None,
            success=False,
            errors=errors
        )


class DeleteTask(graphene.Mutation):
    """Mutation to delete a task."""
    
    class Arguments:
        id = graphene.UUID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = Task.objects.all()
            if org:
                queryset = queryset.filter(project__organization=org)
            
            task = queryset.get(id=id)
            task.delete()
            
            return DeleteTask(success=True, errors=[])
            
        except Task.DoesNotExist:
            errors = ["Task not found"]
        except Exception as e:
            errors = [str(e)]
        
        return DeleteTask(success=False, errors=errors)


# ============================================
# Task Comment Mutations
# ============================================

class CreateTaskComment(graphene.Mutation):
    """Mutation to add a comment to a task."""
    
    class Arguments:
        task_id = graphene.UUID(required=True)
        input = TaskCommentInput(required=True)
    
    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, task_id, input):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = Task.objects.all()
            if org:
                queryset = queryset.filter(project__organization=org)
            
            task = queryset.get(id=task_id)
            
            comment = TaskComment(
                task=task,
                content=input.content,
                author_email=input.author_email
            )
            
            comment.full_clean()
            comment.save()
            
            return CreateTaskComment(
                comment=comment,
                success=True,
                errors=[]
            )
            
        except Task.DoesNotExist:
            errors = ["Task not found"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except Exception as e:
            errors = [str(e)]
        
        return CreateTaskComment(
            comment=None,
            success=False,
            errors=errors
        )


class UpdateTaskComment(graphene.Mutation):
    """Mutation to update a comment."""
    
    class Arguments:
        id = graphene.UUID(required=True)
        content = graphene.String(required=True)
    
    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id, content):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = TaskComment.objects.all()
            if org:
                queryset = queryset.filter(task__project__organization=org)
            
            comment = queryset.get(id=id)
            comment.content = content
            comment.full_clean()
            comment.save()
            
            return UpdateTaskComment(
                comment=comment,
                success=True,
                errors=[]
            )
            
        except TaskComment.DoesNotExist:
            errors = ["Comment not found"]
        except ValidationError as e:
            errors = [str(error) for error in e.messages]
        except Exception as e:
            errors = [str(e)]
        
        return UpdateTaskComment(
            comment=None,
            success=False,
            errors=errors
        )


class DeleteTaskComment(graphene.Mutation):
    """Mutation to delete a comment."""
    
    class Arguments:
        id = graphene.UUID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(root, info, id):
        errors = []
        org = get_organization_from_context(info)
        
        try:
            queryset = TaskComment.objects.all()
            if org:
                queryset = queryset.filter(task__project__organization=org)
            
            comment = queryset.get(id=id)
            comment.delete()
            
            return DeleteTaskComment(success=True, errors=[])
            
        except TaskComment.DoesNotExist:
            errors = ["Comment not found"]
        except Exception as e:
            errors = [str(e)]
        
        return DeleteTaskComment(success=False, errors=errors)


# ============================================
# Root Mutation
# ============================================

class Mutation(graphene.ObjectType):
    """Root Mutation type containing all available mutations."""
    
    # Organization mutations
    create_organization = CreateOrganization.Field()
    update_organization = UpdateOrganization.Field()
    
    # Project mutations
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()
    
    # Task mutations
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    update_task_status = UpdateTaskStatus.Field()
    delete_task = DeleteTask.Field()
    
    # Comment mutations
    create_task_comment = CreateTaskComment.Field()
    update_task_comment = UpdateTaskComment.Field()
    delete_task_comment = DeleteTaskComment.Field()
