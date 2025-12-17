"use client";

import { ProjectStatistics } from "@/types";
import {
  CheckCircle2,
  Clock,
  ListTodo,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";

interface ProjectStatisticsCardProps {
  statistics: ProjectStatistics;
}

export function ProjectStatisticsCard({ statistics }: ProjectStatisticsCardProps) {
  const stats = [
    {
      label: "Total Tasks",
      value: statistics.totalTasks,
      icon: ListTodo,
      color: "text-slate-600",
      bgColor: "bg-slate-100",
    },
    {
      label: "Completed",
      value: statistics.completedTasks,
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      label: "In Progress",
      value: statistics.inProgressTasks,
      icon: Clock,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      label: "To Do",
      value: statistics.todoTasks,
      icon: ListTodo,
      color: "text-slate-600",
      bgColor: "bg-slate-100",
    },
    {
      label: "High Priority",
      value: statistics.highPriorityTasks,
      icon: AlertTriangle,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      label: "Urgent",
      value: statistics.urgentTasks,
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border bg-white p-4 transition-all hover:shadow-sm"
        >
          <div className="flex items-start gap-3">
            <div className={`rounded-lg p-2 ${stat.bgColor}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-sm text-slate-500">{stat.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
