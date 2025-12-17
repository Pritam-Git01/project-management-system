"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@apollo/client";
import { GET_ORGANIZATIONS } from "@/lib/graphql/queries";
import { useOrganizationStore } from "@/stores/organization-store";
import { Organization } from "@/types";
import { Building2, ArrowRight, Plus, Loader2 } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const { currentOrganization, setCurrentOrganization, setOrganizations } =
    useOrganizationStore();

  const { data, loading, error } = useQuery(GET_ORGANIZATIONS);

  useEffect(() => {
    if (data?.organizations) {
      setOrganizations(data.organizations);
    }
  }, [data, setOrganizations]);

  // If already has organization selected, redirect to dashboard
  useEffect(() => {
    if (currentOrganization) {
      router.push(`/organizations/${currentOrganization.slug}/projects`);
    }
  }, [currentOrganization, router]);

  const handleSelectOrganization = (org: Organization) => {
    setCurrentOrganization(org);
    router.push(`/organizations/${org.slug}/projects`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="flex items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="text-lg text-muted-foreground">Loading organizations...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <h2 className="text-lg font-semibold text-red-900">Connection Error</h2>
          <p className="mt-2 text-red-700">
            Unable to connect to the server. Please ensure the backend is running.
          </p>
          <p className="mt-4 text-sm text-red-600">
            Error: {error.message}
          </p>
        </div>
      </div>
    );
  }

  const organizations = data?.organizations || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">ProjectHub</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          {/* Hero Section */}
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Project Management System
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Select an organization to get started or create a new one
            </p>
          </div>

          {/* Organizations Grid */}
          {organizations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {organizations.map((org: Organization) => (
                <button
                  key={org.id}
                  onClick={() => handleSelectOrganization(org)}
                  className="group relative overflow-hidden rounded-xl border bg-white p-6 text-left shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">{org.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{org.slug}</p>
                  {org.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {org.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
                    <span>{org.projectCount || 0} projects</span>
                    <span>{org.activeProjectCount || 0} active</span>
                  </div>
                </button>
              ))}

              {/* Create New Organization Card */}
              <button
                onClick={() => router.push("/organizations/new")}
                className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white/50 p-6 text-center transition-all duration-200 hover:border-primary hover:bg-white"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 transition-colors group-hover:bg-primary/10">
                  <Plus className="h-6 w-6 text-slate-400 group-hover:text-primary" />
                </div>
                <span className="mt-4 font-medium text-slate-600 group-hover:text-primary">
                  Create Organization
                </span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border bg-white p-12 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <Building2 className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No Organizations Yet
              </h3>
              <p className="mt-2 text-slate-600">
                Create your first organization to get started
              </p>
              <button
                onClick={() => router.push("/organizations/new")}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                Create Organization
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
