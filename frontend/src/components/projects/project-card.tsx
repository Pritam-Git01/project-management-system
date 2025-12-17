"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@apollo/client";
import { DELETE_PROJECT } from "@/lib/graphql/mutations";
import { useOrganizationStore } from "@/stores/organization-store";
import { useToast } from "@/components/ui/toaster";
import { EditProjectModal } from "./edit-project-modal";
import { Project } from "@/types";
import {
  formatDate,
  getStatusColor,
  getStatusLabel,
  calculateCompletionPercentage,
  decodeRelayId,
} from "@/lib/utils";
import {
  Calendar,
  CheckCircle2,
  MoreVertical,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react";

interface ProjectCardProps {
  project: Project;
  onUpdate: () => void;
}

export function ProjectCard({ project, onUpdate }: ProjectCardProps) {
  const { currentOrganization } = useOrganizationStore();
  const { toast } = useToast();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteProject] = useMutation(DELETE_PROJECT);

  const completionPercent = calculateCompletionPercentage(
    project.completedTaskCount,
    project.taskCount
  );

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const { data } = await deleteProject({
        variables: { id: decodeRelayId(project.id) },
      });

      if (data?.deleteProject?.success) {
        toast({
          title: "Project deleted",
          description: "The project has been successfully deleted.",
          variant: "success",
        });
        onUpdate();
      } else {
        throw new Error(data?.deleteProject?.errors?.[0] || "Failed to delete project");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete project",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  return (
    <>
      <div className="group relative overflow-hidden rounded-xl border bg-white shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
        {/* Status Badge */}
        <div className="absolute right-3 top-3">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
              project.status
            )}`}
          >
            {getStatusLabel(project.status)}
          </span>
        </div>

        {/* Card Content */}
        <Link
          href={`/organizations/${currentOrganization?.slug}/projects/${project.id}`}
          className="block p-5"
        >
          <h3 className="pr-20 font-semibold text-slate-900 line-clamp-1">
            {project.name}
          </h3>

          {project.description && (
            <p className="mt-2 text-sm text-slate-600 line-clamp-2">
              {project.description}
            </p>
          )}

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Progress</span>
              <span className="font-medium text-slate-900">{completionPercent}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          {/* Meta Info */}
          <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {project.completedTaskCount}/{project.taskCount} tasks
              </span>
            </div>
            {project.dueDate && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(project.dueDate)}</span>
              </div>
            )}
          </div>
        </Link>

        {/* Actions Menu */}
        <div className="absolute right-3 top-10 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="relative">
            <button
              onClick={(e) => {
                e.preventDefault();
                setShowMenu(!showMenu);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-8 z-20 w-36 rounded-lg border bg-white py-1 shadow-lg">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setShowMenu(false);
                      setIsEditModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <Link
                    href={`/organizations/${currentOrganization?.slug}/projects/${project.id}`}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => setShowMenu(false)}
                  >
                    <ExternalLink className="h-4 w-4" />
                    View Details
                  </Link>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleDelete();
                    }}
                    disabled={isDeleting}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <EditProjectModal
        project={project}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          setIsEditModalOpen(false);
          onUpdate();
        }}
      />
    </>
  );
}
