// Organization Types
export interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  projectCount?: number;
  activeProjectCount?: number;
}

export interface RelayConnection<T> {
  edges: {
    node: T;
  }[];
}

export interface OrganizationInput {
  name: string;
  slug?: string;
  contactEmail: string;
  description?: string;
}

export interface OrganizationStatistics {
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  projects: {
    total: number;
    active: number;
    completed: number;
    onHold: number;
  };
  tasks: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    completionRate: number;
  };
}

// Project Types
export type ProjectStatus = "ACTIVE" | "COMPLETED" | "ON_HOLD" | "CANCELLED";

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  dueDate?: string;
  createdAt: string;
  updatedAt?: string;
  taskCount: number;
  completedTaskCount: number;
  completionRate: number;
  statistics?: ProjectStatistics;
  tasks?: Task[];
}

export interface ProjectInput {
  name: string;
  description?: string;
  status?: ProjectStatus;
  dueDate?: string;
}

export interface ProjectStatistics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  completionRate: number;
  highPriorityTasks: number;
  urgentTasks: number;
}

// Task Types
export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeEmail?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt?: string;
  commentCount: number;
  project?: {
    name: string;
  };
  comments?: RelayConnection<TaskComment>;
}

export interface TaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeEmail?: string;
  dueDate?: string;
}

// Comment Types
export interface TaskComment {
  id: string;
  content: string;
  authorEmail: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TaskCommentInput {
  content: string;
  authorEmail: string;
}

// Mutation Response Types
export interface MutationResponse<T> {
  success: boolean;
  errors: string[];
  [key: string]: T | boolean | string[] | undefined;
}

// Filter Types
export interface ProjectFilters {
  status?: ProjectStatus;
  search?: string;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeEmail?: string;
  search?: string;
}

// Status and Priority Options for Forms
export const PROJECT_STATUS_OPTIONS: { value: ProjectStatus; label: string }[] =
  [
    { value: "ACTIVE", label: "Active" },
    { value: "COMPLETED", label: "Completed" },
    { value: "ON_HOLD", label: "On Hold" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

export const TASK_STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

export const TASK_PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];
