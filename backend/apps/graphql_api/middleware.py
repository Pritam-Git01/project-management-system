"""
GraphQL Middleware for Project Management System.

Implements organization-based multi-tenancy by extracting
organization context from requests and making it available
to resolvers.
"""

import logging
from apps.core.models import Organization

logger = logging.getLogger(__name__)


class OrganizationMiddleware:
    """
    Middleware that extracts organization context from requests.
    
    The organization can be specified via:
    1. X-Organization-Slug header
    2. Query parameter: organization_slug
    3. GraphQL variable: organizationSlug
    
    The organization instance is attached to the context
    for use in resolvers and mutations.
    """
    
    def resolve(self, next, root, info, **args):
        """
        Extract organization from request and attach to context.
        
        Args:
            next: The next resolver in the chain
            root: The root value (parent object)
            info: GraphQL resolve info containing request context
            **args: Arguments passed to the resolver
        
        Returns:
            The result of the next resolver
        """
        # Only process at the top level
        if root is None:
            request = info.context
            organization = None
            organization_slug = None
            
            # Try to get organization slug from various sources
            if hasattr(request, 'META'):
                # 1. From HTTP header
                organization_slug = request.META.get('HTTP_X_ORGANIZATION_SLUG')
                
                # 2. From query parameters
                if not organization_slug:
                    organization_slug = request.GET.get('organization_slug')
            
            # 3. From GraphQL variables
            if not organization_slug and hasattr(info, 'variable_values'):
                organization_slug = info.variable_values.get('organizationSlug')
            
            # Fetch organization if slug is provided
            if organization_slug:
                try:
                    organization = Organization.objects.get(
                        slug=organization_slug,
                        is_active=True
                    )
                    logger.debug(f"Organization context set: {organization.name}")
                except Organization.DoesNotExist:
                    logger.warning(f"Organization not found: {organization_slug}")
                    organization = None
            
            # Attach organization to context
            info.context.organization = organization
            info.context.organization_slug = organization_slug
        
        return next(root, info, **args)


def get_organization_from_context(info):
    """
    Helper function to get organization from GraphQL context.
    
    Args:
        info: GraphQL resolve info
        
    Returns:
        Organization instance or None
    """
    return getattr(info.context, 'organization', None)


def require_organization(func):
    """
    Decorator to require organization context for resolvers/mutations.
    
    Raises:
        Exception: If no organization is set in context
    """
    def wrapper(root, info, *args, **kwargs):
        organization = get_organization_from_context(info)
        if not organization:
            raise Exception(
                "Organization context required. "
                "Please provide X-Organization-Slug header or organizationSlug variable."
            )
        return func(root, info, *args, organization=organization, **kwargs)
    return wrapper
