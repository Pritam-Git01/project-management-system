"use client";

import { useMutation } from "@apollo/client";
import { UPDATE_TASK_STATUS } from "@/lib/graphql/mutations";
import { useToast } from "@/components/ui/toaster";
import { Task, TaskStatus, TASK_STATUS_OPTIONS } from "@/types";
import { TaskCard } from "./task-card";
import { decodeRelayId, getStatusColor, getStatusLabel } from "@/lib/utils";

interface TaskBoardProps {
  projectId: string;
  tasks: Task[];
  onUpdate: () => void;
}

const COLUMNS: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

export function TaskBoard({ projectId, tasks, onUpdate }: TaskBoardProps) {
  const { toast } = useToast();
  const [updateTaskStatus] = useMutation(UPDATE_TASK_STATUS);

  const tasksByStatus = COLUMNS.reduce((acc, status) => {
    acc[status] = tasks.filter((task) => task.status === status);
    return acc;
  }, {} as Record<TaskStatus, Task[]>);

  // Store the ORIGINAL task.id (encoded), not decoded
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    
    // Find task using original ID
    const task = tasks.find((t) => t.id === taskId);

    if (!task || task.status === status) return;

    // Decode ID only when sending to backend
    const decodedId = decodeRelayId(taskId);

    try {
      const { data } = await updateTaskStatus({
        variables: { id: decodedId, status },
        optimisticResponse: {
          updateTaskStatus: {
            __typename: "UpdateTaskStatus",
            success: true,
            errors: [],
            task: {
              __typename: "TaskType",
              id: taskId,
              status,
              updatedAt: new Date().toISOString(),
            },
          },
        },
      });

      if (data?.updateTaskStatus?.success) {
        toast({
          title: "Task updated",
          description: `Task moved to ${getStatusLabel(status)}`,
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

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((status) => (
        <div
          key={status}
          className="flex w-72 flex-shrink-0 flex-col rounded-lg bg-slate-50"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, status)}
        >
          {/* Column Header */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(
                  status
                )}`}
              >
                {getStatusLabel(status)}
              </span>
              <span className="text-sm text-slate-500">
                {tasksByStatus[status].length}
              </span>
            </div>
          </div>

          {/* Column Content */}
          <div className="flex-1 space-y-2 p-2 pt-0">
            {tasksByStatus[status].length > 0 ? (
              tasksByStatus[status].map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <TaskCard task={task} onUpdate={onUpdate} compact />
                </div>
              ))
            ) : (
              <div className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 text-sm text-slate-400">
                Drop tasks here
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}