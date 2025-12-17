"""
Django Admin configuration for Core models.

Provides administrative interface for managing:
- Organizations
- Projects
- Tasks
- Task Comments
"""

from django.contrib import admin
from .models import Organization, Project, Task, TaskComment


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    """Admin interface for Organization model."""
    
    list_display = ['name', 'slug', 'contact_email', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'slug', 'contact_email']
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ['id', 'created_at', 'updated_at']
    
    fieldsets = (
        (None, {
            'fields': ('name', 'slug', 'description')
        }),
        ('Contact', {
            'fields': ('contact_email',)
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Metadata', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


class TaskInline(admin.TabularInline):
    """Inline admin for tasks within project view."""
    
    model = Task
    extra = 0
    fields = ['title', 'status', 'priority', 'assignee_email', 'due_date']
    readonly_fields = ['id']
    show_change_link = True


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    """Admin interface for Project model."""
    
    list_display = ['name', 'organization', 'status', 'due_date', 'task_count', 'completion_rate', 'created_at']
    list_filter = ['status', 'organization', 'created_at']
    search_fields = ['name', 'description', 'organization__name']
    readonly_fields = ['id', 'created_at', 'updated_at', 'task_count', 'completed_task_count', 'completion_rate']
    autocomplete_fields = ['organization']
    date_hierarchy = 'created_at'
    inlines = [TaskInline]
    
    fieldsets = (
        (None, {
            'fields': ('organization', 'name', 'description')
        }),
        ('Status', {
            'fields': ('status', 'due_date')
        }),
        ('Statistics', {
            'fields': ('task_count', 'completed_task_count', 'completion_rate'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def task_count(self, obj):
        return obj.task_count
    task_count.short_description = 'Tasks'
    
    def completion_rate(self, obj):
        return f"{obj.completion_rate}%"
    completion_rate.short_description = 'Completion'


class TaskCommentInline(admin.TabularInline):
    """Inline admin for comments within task view."""
    
    model = TaskComment
    extra = 0
    fields = ['author_email', 'content', 'created_at']
    readonly_fields = ['id', 'created_at']


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    """Admin interface for Task model."""
    
    list_display = ['title', 'project', 'status', 'priority', 'assignee_email', 'due_date', 'comment_count', 'created_at']
    list_filter = ['status', 'priority', 'project__organization', 'created_at']
    search_fields = ['title', 'description', 'assignee_email', 'project__name']
    readonly_fields = ['id', 'created_at', 'updated_at', 'comment_count']
    autocomplete_fields = ['project']
    date_hierarchy = 'created_at'
    inlines = [TaskCommentInline]
    
    fieldsets = (
        (None, {
            'fields': ('project', 'title', 'description')
        }),
        ('Assignment', {
            'fields': ('status', 'priority', 'assignee_email', 'due_date')
        }),
        ('Statistics', {
            'fields': ('comment_count',),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def comment_count(self, obj):
        return obj.comment_count
    comment_count.short_description = 'Comments'


@admin.register(TaskComment)
class TaskCommentAdmin(admin.ModelAdmin):
    """Admin interface for TaskComment model."""
    
    list_display = ['short_content', 'task', 'author_email', 'created_at']
    list_filter = ['task__project__organization', 'created_at']
    search_fields = ['content', 'author_email', 'task__title']
    readonly_fields = ['id', 'created_at', 'updated_at']
    autocomplete_fields = ['task']
    
    fieldsets = (
        (None, {
            'fields': ('task', 'content', 'author_email')
        }),
        ('Metadata', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def short_content(self, obj):
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    short_content.short_description = 'Content'
