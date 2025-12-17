"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { DELETE_TASK, UPDATE_TASK_STATUS } from "@/lib/graphql/mutations";
import { useToast } from "@/components/ui/toaster";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Task, TaskStatus, TASK_STATUS_OPTIONS } from "@/types";
import { EditTaskModal } from "./edit-task-modal";
import { TaskDetailModal } from "./task-detail-modal";
import {
  formatDate,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
  getInitials,
  decodeRelayId,
} from "@/lib/utils";
import {
  Calendar,
  MessageSquare,
  MoreVertical,
  Pencil,
  Trash2,
  User,
  Eye,
} from "lucide-react";

interface TaskCardProps {
  task: Task;
  onUpdate: () => void;
  compact?: boolean;
}

export function TaskCard({ task, onUpdate, compact = false }: TaskCardProps) {
  const { toast } = useToast();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteTask] = useMutation(DELETE_TASK);
  const [updateTaskStatus] = useMutation(UPDATE_TASK_STATUS);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    setIsDeleting(true);
    try {
      const { data } = await deleteTask({
        variables: { id: decodeRelayId(task.id) },
      });

      if (data?.deleteTask?.success) {
        toast({
          title: "Task deleted",
          description: "The task has been successfully deleted.",
          variant: "success",
        });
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
      setShowMenu(false);
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      const { data } = await updateTaskStatus({
        variables: { id: decodeRelayId(task.id), status: newStatus },
      });

      if (data?.updateTaskStatus?.success) {
        toast({
          title: "Task updated",
          description: `Status changed to ${getStatusLabel(newStatus)}`,
          variant: "success",
        });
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

  if (compact) {
    return (
      <>
        <div
          className="rounded-lg border bg-white p-3 shadow-sm transition-all hover:shadow-md"
          onClick={() => setIsDetailModalOpen(true)}
        >
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-slate-900 line-clamp-2">{task.title}</h4>
            <span
              className={`flex-shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${getPriorityColor(
                task.priority
              )}`}
            >
              {getPriorityLabel(task.priority)}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
            {task.assigneeEmail && (
              <div className="flex items-center gap-1">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[8px] font-medium">
                  {getInitials(task.assigneeEmail)}
                </div>
              </div>
            )}
            {task.dueDate && (
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(task.dueDate)}
              </div>
            )}
            {task.commentCount > 0 && (
              <div className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                {task.commentCount}
              </div>
            )}
          </div>
        </div>

        <TaskDetailModal
          taskId={decodeRelayId(task.id)}
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          onUpdate={onUpdate}
        />
      </>
    );
  }

  return (
    <>
      <div className="group relative rounded-lg border bg-white p-4 transition-all hover:shadow-sm">
        <div className="flex items-start justify-between gap-3">
          {/* Task Info */}
          <div
            className="flex-1 cursor-pointer"
            onClick={() => setIsDetailModalOpen(true)}
          >
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-slate-900">{task.title}</h4>
            </div>

            {task.description && (
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                {task.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-500">
             
              {/* Status */}
              <div onClick={(e) => e.stopPropagation()}>
                <Select
                  value={task.status}
                  onValueChange={(value) => handleStatusChange(value as TaskStatus)}
                >
                  <SelectTrigger
                    className={`h-6 w-auto gap-1 border-0 bg-transparent py-0 px-2 text-xs font-medium focus:ring-0 focus:ring-offset-0 ${getStatusColor(
                      task.status
                    )}`}
                  >
                    <SelectValue />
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

              {/* Priority */}
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPriorityColor(
                  task.priority
                )}`}
              >
                {getPriorityLabel(task.priority)}
              </span>

              {/* Assignee */}
              {task.assigneeEmail && (
                <div className="flex items-center gap-1.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[8px] font-medium">
                    {getInitials(task.assigneeEmail)}
                  </div>
                  <span className="text-xs">{task.assigneeEmail}</span>
                </div>
              )}

              {/* Due Date */}
              {task.dueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="text-xs">{formatDate(task.dueDate)}</span>
                </div>
              )}

              {/* Comments */}
              {task.commentCount > 0 && (
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span className="text-xs">{task.commentCount}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-600 group-hover:opacity-100"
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
                    onClick={() => {
                      setShowMenu(false);
                      setIsDetailModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-4 w-4" />
                    View Details
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setIsEditModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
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

      {/* Modals */}
      <EditTaskModal
        task={task}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          setIsEditModalOpen(false);
          onUpdate();
        }}
      />

      <TaskDetailModal
        taskId={decodeRelayId(task.id)}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onUpdate={onUpdate}
      />
    </>
  );
}
