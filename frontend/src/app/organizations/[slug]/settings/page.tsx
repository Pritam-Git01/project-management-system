"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@apollo/client";
import { UPDATE_ORGANIZATION } from "@/lib/graphql/mutations";
import { useOrganizationStore } from "@/stores/organization-store";
import { useToast } from "@/components/ui/toaster";
import { formatDateTime } from "@/lib/utils";
import { Building2, Mail, Calendar, Loader2, Save } from "lucide-react";

export default function SettingsPage() {
  const { currentOrganization, setCurrentOrganization } = useOrganizationStore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    contactEmail: "",
    description: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [updateOrganization] = useMutation(UPDATE_ORGANIZATION);

  // Initialize form data
  useEffect(() => {
    if (currentOrganization) {
      setFormData({
        name: currentOrganization.name,
        contactEmail: currentOrganization.contactEmail,
        description: currentOrganization.description || "",
      });
    }
  }, [currentOrganization]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Organization name is required";
    }

    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      newErrors.contactEmail = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !currentOrganization) return;

    setIsSubmitting(true);
    try {
      const { data } = await updateOrganization({
        variables: {
          slug: currentOrganization.slug,
          input: {
            name: formData.name.trim(),
            contactEmail: formData.contactEmail.trim(),
            description: formData.description.trim(),
          },
        },
      });

      if (data?.updateOrganization?.success) {
        setCurrentOrganization(data.updateOrganization.organization);
        toast({
          title: "Settings saved",
          description: "Organization settings have been updated.",
          variant: "success",
        });
      } else {
        throw new Error(
          data?.updateOrganization?.errors?.[0] || "Failed to update settings"
        );
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentOrganization) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-slate-600">
          Manage your organization settings
        </p>
      </div>

      {/* Organization Info Card */}
      <div className="rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Organization Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Basic information about your organization
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Organization Name <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={`h-10 w-full rounded-lg border bg-white pl-10 pr-3 text-sm outline-none transition-colors focus:ring-1 ${
                    errors.name
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-200 focus:border-primary focus:ring-primary"
                  }`}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            {/* Contact Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Contact Email <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, contactEmail: e.target.value })
                  }
                  className={`h-10 w-full rounded-lg border bg-white pl-10 pr-3 text-sm outline-none transition-colors focus:ring-1 ${
                    errors.contactEmail
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-200 focus:border-primary focus:ring-primary"
                  }`}
                />
              </div>
              {errors.contactEmail && (
                <p className="mt-1 text-sm text-red-500">{errors.contactEmail}</p>
              )}
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe your organization..."
                rows={3}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      {/* Organization Details */}
      <div className="rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Organization Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Read-only information about your organization
          </p>
        </div>

        <div className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Slug */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Organization Slug
              </label>
              <div className="mt-1 flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50 px-3">
                <span className="text-sm text-slate-600">
                  {currentOrganization.slug}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Used in URLs and API requests
              </p>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Status
              </label>
              <div className="mt-1 flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50 px-3">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    currentOrganization.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {currentOrganization.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            {/* Created At */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Created
              </label>
              <div className="mt-1 flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-600">
                  {formatDateTime(currentOrganization.createdAt)}
                </span>
              </div>
            </div>

            {/* Projects Count */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Projects
              </label>
              <div className="mt-1 flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50 px-3">
                <span className="text-sm text-slate-600">
                  {currentOrganization.projectCount || 0} total (
                  {currentOrganization.activeProjectCount || 0} active)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-red-200 bg-red-50 shadow-sm">
        <div className="border-b border-red-200 p-6">
          <h2 className="text-lg font-semibold text-red-900">Danger Zone</h2>
          <p className="mt-1 text-sm text-red-700">
            Irreversible and destructive actions
          </p>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-red-900">Delete Organization</h3>
              <p className="text-sm text-red-700">
                Once deleted, all projects and tasks will be permanently removed.
              </p>
            </div>
            <button
              onClick={() =>
                toast({
                  title: "Not implemented",
                  description:
                    "Organization deletion is not available in this demo.",
                  variant: "destructive",
                })
              }
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Delete Organization
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
