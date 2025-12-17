"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@apollo/client";
import { GET_PROJECT } from "@/lib/graphql/queries";
import { useOrganizationStore } from "@/stores/organization-store";
import { TaskList } from "@/components/tasks/task-list";
import { TaskBoard } from "@/components/tasks/task-board";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { ProjectStatisticsCard } from "@/components/projects/project-statistics-card";
import { EditProjectModal } from "@/components/projects/edit-project-modal";
import {
  formatDate,
  getStatusColor,
  getStatusLabel,
  decodeRelayId,
} from "@/lib/utils";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  LayoutList,
  LayoutGrid,
  Loader2,
  Pencil,
  Plus,
} from "lucide-react";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentOrganization } = useOrganizationStore();
  const projectId = decodeRelayId(params.projectId as string);

  const [viewMode, setViewMode] = useState<"list" | "board">("list");
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isEditProjectModalOpen, setIsEditProjectModalOpen] = useState(false);

  const { data, loading, error, refetch } = useQuery(GET_PROJECT, {
    variables: { id: projectId },
    skip: !projectId,
  });

  const project = data?.project;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading project...</span>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <h3 className="font-semibold text-red-900">Project Not Found</h3>
        <p className="mt-1 text-red-700">
          {error?.message || "The requested project could not be found."}
        </p>
        <button
          onClick={() => router.push(`/organizations/${currentOrganization?.slug}/projects`)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => router.push(`/organizations/${currentOrganization?.slug}/projects`)}
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </button>

      {/* Project Header */}
      <div className="rounded-xl border bg-white p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                  project.status
                )}`}
              >
                {getStatusLabel(project.status)}
              </span>
            </div>
            {project.description && (
              <p className="mt-2 text-slate-600">{project.description}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {project.completedTaskCount}/{project.taskCount} tasks completed
                </span>
              </div>
              {project.dueDate && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <span>Due {formatDate(project.dueDate)}</span>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsEditProjectModalOpen(true)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <Pencil className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Overall Progress</span>
            <span className="font-medium text-slate-900">
              {project.completionRate}%
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${project.completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Statistics */}
      {project.statistics && (
        <ProjectStatisticsCard statistics={project.statistics} />
      )}

      {/* Tasks Section */}
      <div className="rounded-xl border bg-white">
        {/* Tasks Header */}
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold text-slate-900">Tasks</h2>
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex rounded-lg border bg-slate-50 p-1">
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${viewMode === "list"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                  }`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("board")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${viewMode === "board"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                  }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>

            {/* Add Task Button */}
            <button
              onClick={() => setIsCreateTaskModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        </div>

        {/* Tasks Content */}
        {/* Tasks Content */}
        <div className="p-4">
          {viewMode === "list" ? (
            <TaskList
              projectId={projectId}
              tasks={project.tasks?.edges?.map((edge: any) => edge.node) || []}
              onUpdate={refetch}
            />
          ) : (
            <TaskBoard
              projectId={projectId}
              tasks={project.tasks?.edges?.map((edge: any) => edge.node) || []}
              onUpdate={refetch}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateTaskModal
        projectId={projectId}
        isOpen={isCreateTaskModalOpen}
        onClose={() => setIsCreateTaskModalOpen(false)}
        onSuccess={() => {
          setIsCreateTaskModalOpen(false);
          refetch();
        }}
      />

      <EditProjectModal
        project={project}
        isOpen={isEditProjectModalOpen}
        onClose={() => setIsEditProjectModalOpen(false)}
        onSuccess={() => {
          setIsEditProjectModalOpen(false);
          refetch();
        }}
      />
    </div>
  );
}
