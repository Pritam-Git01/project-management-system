"use client";

import { useState } from "react";
import { Task, TaskStatus, TaskPriority, TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from "@/types";
import { TaskCard } from "./task-card";
import { Search, X, ListTodo } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TaskListProps {
  projectId: string;
  tasks: Task[];
  onUpdate: () => void;
}

export function TaskList({ projectId, tasks, onUpdate }: TaskListProps) {
  const [filters, setFilters] = useState<{
    status?: TaskStatus;
    priority?: TaskPriority;
    search?: string;
  }>({});

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filters.status && task.status !== filters.status) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.search) {
      const search = filters.search.toLowerCase();
      if (
        !task.title.toLowerCase().includes(search) &&
        !task.description?.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    return true;
  });

  const clearFilters = () => {
    setFilters({});
  };

  const hasActiveFilters = filters.status || filters.priority || filters.search;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={filters.search || ""}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value || undefined })
            }
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
          />
          {filters.search && (
            <button
              onClick={() => setFilters({ ...filters, search: undefined })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        {/* Status Filter */}
        <Select
          value={filters.status || "ALL"}
          onValueChange={(value) =>
            setFilters({
              ...filters,
              status: value === "ALL" ? undefined : (value as TaskStatus),
            })
          }
        >
          <SelectTrigger className="h-9 w-[140px] bg-white">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            {TASK_STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

       
        {/* Priority Filter */}
        <Select
          value={filters.priority || "ALL"}
          onValueChange={(value) =>
            setFilters({
              ...filters,
              priority: value === "ALL" ? undefined : (value as TaskPriority),
            })
          }
        >
          <SelectTrigger className="h-9 w-[140px] bg-white">
            <SelectValue placeholder="All Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priority</SelectItem>
            {TASK_PRIORITY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            Clear
          </button>
        )}
      </div>

      {/* Task List */}
      {filteredTasks.length > 0 ? (
        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <TaskCard key={task.id} task={task} onUpdate={onUpdate} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-12 text-center">
          <ListTodo className="h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-medium text-slate-900">No tasks found</h3>
          <p className="mt-1 text-sm text-slate-500">
            {hasActiveFilters
              ? "No tasks match your current filters"
              : "Add a task to get started"}
          </p>
        </div>
      )}
    </div>
  );
}
