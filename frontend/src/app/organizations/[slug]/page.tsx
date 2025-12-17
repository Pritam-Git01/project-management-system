"use client";

import { useQuery } from "@apollo/client";
import { GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganizationStore } from "@/stores/organization-store";
import { useRouter } from "next/navigation";
import { Project } from "@/types";
import {
  getStatusColor,
  getStatusLabel,
  calculateCompletionPercentage,
} from "@/lib/utils";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  Loader2,
  Plus,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { currentOrganization } = useOrganizationStore();

  const { data, loading, error } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrganization?.slug },
    skip: !currentOrganization?.slug,
  });

  const projects: Project[] = data?.projects || [];

  // Calculate statistics
  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === "ACTIVE").length,
    completedProjects: projects.filter((p) => p.status === "COMPLETED").length,
    totalTasks: projects.reduce((acc, p) => acc + p.taskCount, 0),
    completedTasks: projects.reduce((acc, p) => acc + p.completedTaskCount, 0),
  };

  const overallCompletion = calculateCompletionPercentage(
    stats.completedTasks,
    stats.totalTasks
  );

  // Get recent active projects
  const recentProjects = projects
    .filter((p) => p.status === "ACTIVE")
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <h3 className="font-semibold text-red-900">Error Loading Dashboard</h3>
        <p className="mt-1 text-red-700">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Welcome to {currentOrganization?.name}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2.5">
              <FolderKanban className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {stats.totalProjects}
              </p>
              <p className="text-sm text-slate-500">Total Projects</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2.5">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {stats.activeProjects}
              </p>
              <p className="text-sm text-slate-500">Active Projects</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-2.5">
              <Clock className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {stats.completedTasks}/{stats.totalTasks}
              </p>
              <p className="text-sm text-slate-500">Tasks Completed</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-2.5">
              <AlertCircle className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {overallCompletion}%
              </p>
              <p className="text-sm text-slate-500">Overall Progress</p>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Overall Progress</h2>
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">
              {stats.completedTasks} of {stats.totalTasks} tasks completed
            </span>
            <span className="font-medium text-slate-900">{overallCompletion}%</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${overallCompletion}%` }}
            />
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="rounded-xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="font-semibold text-slate-900">Active Projects</h2>
          <button
            onClick={() =>
              router.push(`/organizations/${currentOrganization?.slug}/projects`)
            }
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {recentProjects.length > 0 ? (
          <div className="divide-y">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-slate-50"
                onClick={() =>
                  router.push(
                    `/organizations/${currentOrganization?.slug}/projects/${project.id}`
                  )
                }
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-slate-900">{project.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {getStatusLabel(project.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {project.completedTaskCount}/{project.taskCount} tasks completed
                  </p>
                </div>
                <div className="ml-4 w-32">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-medium">{project.completionRate}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${project.completionRate}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12">
            <FolderKanban className="h-12 w-12 text-slate-300" />
            <h3 className="mt-4 font-medium text-slate-900">No active projects</h3>
            <p className="mt-1 text-sm text-slate-500">
              Create a project to get started
            </p>
            <button
              onClick={() =>
                router.push(`/organizations/${currentOrganization?.slug}/projects`)
              }
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Create Project
            </button>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button
          onClick={() =>
            router.push(`/organizations/${currentOrganization?.slug}/projects`)
          }
          className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
        >
          <div className="rounded-lg bg-primary/10 p-3">
            <FolderKanban className="h-6 w-6 text-primary" />
          </div>
          <div className="text-left">
            <h3 className="font-medium text-slate-900">View Projects</h3>
            <p className="text-sm text-slate-500">Manage all your projects</p>
          </div>
        </button>

        <button
          onClick={() =>
            router.push(`/organizations/${currentOrganization?.slug}/projects`)
          }
          className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
        >
          <div className="rounded-lg bg-green-100 p-3">
            <Plus className="h-6 w-6 text-green-600" />
          </div>
          <div className="text-left">
            <h3 className="font-medium text-slate-900">New Project</h3>
            <p className="text-sm text-slate-500">Start a new project</p>
          </div>
        </button>

        <button
          onClick={() =>
            router.push(`/organizations/${currentOrganization?.slug}/settings`)
          }
          className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
        >
          <div className="rounded-lg bg-slate-100 p-3">
            <AlertCircle className="h-6 w-6 text-slate-600" />
          </div>
          <div className="text-left">
            <h3 className="font-medium text-slate-900">Settings</h3>
            <p className="text-sm text-slate-500">Organization settings</p>
          </div>
        </button>
      </div>
    </div>
  );
}
