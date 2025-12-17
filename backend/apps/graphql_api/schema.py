"""
GraphQL Schema for Project Management System.

This module combines all queries and mutations into
a single GraphQL schema.
"""

import graphene
from .queries import Query
from .mutations import Mutation


# Create the GraphQL schema
schema = graphene.Schema(
    query=Query,
    mutation=Mutation,
    auto_camelcase=True  # Convert snake_case to camelCase in GraphQL
)
