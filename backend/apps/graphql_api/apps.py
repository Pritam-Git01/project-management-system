from django.apps import AppConfig


class GraphqlApiConfig(AppConfig):
    """Configuration for the GraphQL API application."""
    
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.graphql_api'
    verbose_name = 'GraphQL API'
