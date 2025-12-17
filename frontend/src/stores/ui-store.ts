import { create } from "zustand";

interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive" | "success";
}

interface UIState {
  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Modals
  createProjectModalOpen: boolean;
  editProjectModalOpen: boolean;
  deleteProjectModalOpen: boolean;
  createTaskModalOpen: boolean;
  editTaskModalOpen: boolean;
  deleteTaskModalOpen: boolean;
  
  // Selected items for editing/deleting
  selectedProjectId: string | null;
  selectedTaskId: string | null;

  // Modal actions
  openCreateProjectModal: () => void;
  openEditProjectModal: (projectId: string) => void;
  openDeleteProjectModal: (projectId: string) => void;
  openCreateTaskModal: () => void;
  openEditTaskModal: (taskId: string) => void;
  openDeleteTaskModal: (taskId: string) => void;
  closeAllModals: () => void;

  // Toasts
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Sidebar
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Modals
  createProjectModalOpen: false,
  editProjectModalOpen: false,
  deleteProjectModalOpen: false,
  createTaskModalOpen: false,
  editTaskModalOpen: false,
  deleteTaskModalOpen: false,

  // Selected items
  selectedProjectId: null,
  selectedTaskId: null,

  // Modal actions
  openCreateProjectModal: () => set({ createProjectModalOpen: true }),
  openEditProjectModal: (projectId) =>
    set({ editProjectModalOpen: true, selectedProjectId: projectId }),
  openDeleteProjectModal: (projectId) =>
    set({ deleteProjectModalOpen: true, selectedProjectId: projectId }),
  openCreateTaskModal: () => set({ createTaskModalOpen: true }),
  openEditTaskModal: (taskId) =>
    set({ editTaskModalOpen: true, selectedTaskId: taskId }),
  openDeleteTaskModal: (taskId) =>
    set({ deleteTaskModalOpen: true, selectedTaskId: taskId }),
  closeAllModals: () =>
    set({
      createProjectModalOpen: false,
      editProjectModalOpen: false,
      deleteProjectModalOpen: false,
      createTaskModalOpen: false,
      editTaskModalOpen: false,
      deleteTaskModalOpen: false,
      selectedProjectId: null,
      selectedTaskId: null,
    }),

  // Toasts
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { ...toast, id: `toast-${Date.now()}-${Math.random()}` },
      ],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
