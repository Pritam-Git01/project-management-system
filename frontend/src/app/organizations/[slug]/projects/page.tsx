"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganizationStore } from "@/stores/organization-store";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectFilters } from "@/components/projects/project-filters";
import { CreateProjectModal } from "@/components/projects/create-project-modal";
import { Project, ProjectStatus } from "@/types";
import { Plus, FolderKanban, Loader2 } from "lucide-react";

export default function ProjectsPage() {
  const { currentOrganization } = useOrganizationStore();
  const [filters, setFilters] = useState<{
    status?: ProjectStatus;
    search?: string;
  }>({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data, loading, error, refetch } = useQuery(GET_PROJECTS, {
    variables: {
      organizationSlug: currentOrganization?.slug,
      status: filters.status,
      search: filters.search,
    },
    skip: !currentOrganization?.slug,
  });

  const projects: Project[] = data?.projects || [];

  const handleFilterChange = (newFilters: { status?: ProjectStatus; search?: string }) => {
    setFilters(newFilters);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading projects...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <h3 className="font-semibold text-red-900">Error Loading Projects</h3>
        <p className="mt-1 text-red-700">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-slate-600">
            Manage your organization's projects
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <ProjectFilters filters={filters} onFilterChange={handleFilterChange} />

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onUpdate={() => refetch()}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border bg-white p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <FolderKanban className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No Projects Found
          </h3>
          <p className="mt-2 text-slate-600">
            {filters.status || filters.search
              ? "No projects match your current filters"
              : "Create your first project to get started"}
          </p>
          {!filters.status && !filters.search && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Create Project
            </button>
          )}
        </div>
      )}

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refetch();
        }}
      />
    </div>
  );
}
