"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_TASK } from "@/lib/graphql/queries";
import { UPDATE_TASK_STATUS, DELETE_TASK } from "@/lib/graphql/mutations";
import { useToast } from "@/components/ui/toaster";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CommentList } from "@/components/comments/comment-list";
import { CommentForm } from "@/components/comments/comment-form";
import { EditTaskModal } from "./edit-task-modal";
import {
  Task,
  TaskStatus,
  TASK_STATUS_OPTIONS,
  TASK_PRIORITY_OPTIONS,
} from "@/types";
import {
  formatDateTime,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
  getInitials,
} from "@/lib/utils";
import {
  X,
  Loader2,
  Calendar,
  User,
  Clock,
  MessageSquare,
  Pencil,
  Trash2,
  FolderKanban,
} from "lucide-react";

interface TaskDetailModalProps {
  taskId: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export function TaskDetailModal({
  taskId,
  isOpen,
  onClose,
  onUpdate,
}: TaskDetailModalProps) {
  const { toast } = useToast();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, loading, error, refetch } = useQuery(GET_TASK, {
    variables: { id: taskId },
    skip: !isOpen || !taskId,
  });

  const [updateTaskStatus] = useMutation(UPDATE_TASK_STATUS);
  const [deleteTask] = useMutation(DELETE_TASK);

  const task: Task | null = data?.task || null;

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      const { data } = await updateTaskStatus({
        variables: { id: taskId, status: newStatus },
      });

      if (data?.updateTaskStatus?.success) {
        toast({
          title: "Task updated",
          description: `Status changed to ${getStatusLabel(newStatus)}`,
          variant: "success",
        });
        refetch();
        onUpdate();
      } else {
        throw new Error(data?.updateTaskStatus?.errors?.[0]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task status",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    setIsDeleting(true);
    try {
      const { data } = await deleteTask({
        variables: { id: taskId },
      });

      if (data?.deleteTask?.success) {
        toast({
          title: "Task deleted",
          description: "The task has been successfully deleted.",
          variant: "success",
        });
        onClose();
        onUpdate();
      } else {
        throw new Error(data?.deleteTask?.errors?.[0]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete task",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-8">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative w-full max-w-2xl animate-scale-in rounded-xl bg-white shadow-xl">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error || !task ? (
            <div className="p-6">
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
                <p className="text-red-700">Failed to load task details</p>
              </div>
              <button
                onClick={onClose}
                className="mt-4 w-full rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-start justify-between border-b p-6">
                <div className="flex-1 pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                        task.status
                      )}`}
                    >
                      {getStatusLabel(task.status)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getPriorityColor(
                        task.priority
                      )}`}
                    >
                      {getPriorityLabel(task.priority)}
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">
                    {task.title}
                  </h2>
                  {task.project && (
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                      <FolderKanban className="h-4 w-4" />
                      {task.project.name}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <Pencil className="h-5 w-5" />
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={onClose}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Description */}
                {task.description && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-slate-700">Description</h3>
                    <p className="mt-2 whitespace-pre-wrap text-slate-600">
                      {task.description}
                    </p>
                  </div>
                )}

                {/* Details Grid */}
                <div className="mb-6 grid gap-4 sm:grid-cols-2">
                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <Select
                      value={task.status}
                      onValueChange={(value) =>
                        handleStatusChange(value as TaskStatus)
                      }
                    >
                      <SelectTrigger className="mt-1 h-9 w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Assignee */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Assignee
                    </label>
                    <div className="mt-1 flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
                      {task.assigneeEmail ? (
                        <>
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[8px] font-medium text-primary">
                            {getInitials(task.assigneeEmail)}
                          </div>
                          <span className="text-sm text-slate-700">
                            {task.assigneeEmail}
                          </span>
                        </>
                      ) : (
                        <>
                          <User className="h-4 w-4 text-slate-400" />
                          <span className="text-sm text-slate-500">Unassigned</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Due Date
                    </label>
                    <div className="mt-1 flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-700">
                        {task.dueDate ? formatDateTime(task.dueDate) : "No due date"}
                      </span>
                    </div>
                  </div>

                  {/* Created */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Created
                    </label>
                    <div className="mt-1 flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-700">
                        {formatDateTime(task.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="border-t pt-6">
                  <div className="mb-4 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-slate-400" />
                    <h3 className="font-medium text-slate-900">
                      Comments ({task.comments?.edges.length || 0})
                    </h3>
                  </div>

                  {/* Comment Form */}
                  <CommentForm
                    taskId={taskId}
                    onSuccess={() => refetch()}
                  />

                  {/* Comments List */}
                  <CommentList
                    comments={task.comments?.edges.map((edge) => edge.node) || []}
                    onUpdate={() => refetch()}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {task && (
        <EditTaskModal
          task={task}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={() => {
            setIsEditModalOpen(false);
            refetch();
            onUpdate();
          }}
        />
      )}
    </>
  );
}
