"use client";

import { useState, useEffect } from "react";
import { ProjectStatus, PROJECT_STATUS_OPTIONS } from "@/types";
import { Search, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProjectFiltersProps {
  filters: {
    status?: ProjectStatus;
    search?: string;
  };
  onFilterChange: (filters: { status?: ProjectStatus; search?: string }) => void;
}

export function ProjectFilters({ filters, onFilterChange }: ProjectFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        onFilterChange({ ...filters, search: searchValue || undefined });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleStatusChange = (status: string) => {
    onFilterChange({
      ...filters,
      status: status === "ALL" ? undefined : (status as ProjectStatus),
    });
  };

  const clearFilters = () => {
    setSearchValue("");
    onFilterChange({});
  };

  const hasActiveFilters = filters.status || filters.search;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="relative flex-1 sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search projects..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
        />
        {searchValue && (
          <button
            onClick={() => setSearchValue("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Status Filter & Clear */}
      <div className="flex items-center gap-3">
        <Select
          value={filters.status || "ALL"}
          onValueChange={(value) => handleStatusChange(value)}
        >
          <SelectTrigger className="h-10 w-[180px] bg-white">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            {PROJECT_STATUS_OPTIONS.map((option) => (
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
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
