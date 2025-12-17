"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@apollo/client";
import { GET_ORGANIZATION } from "@/lib/graphql/queries";
import { useOrganizationStore } from "@/stores/organization-store";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Loader2 } from "lucide-react";

export default function OrganizationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { setCurrentOrganization, currentOrganization } = useOrganizationStore();

  const { data, loading, error } = useQuery(GET_ORGANIZATION, {
    variables: { slug },
    skip: !slug,
  });

  useEffect(() => {
    if (data?.organization) {
      setCurrentOrganization(data.organization);
    }
  }, [data, setCurrentOrganization]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="text-lg text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !data?.organization) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <h2 className="text-lg font-semibold text-red-900">Organization Not Found</h2>
          <p className="mt-2 text-red-700">
            The organization "{slug}" does not exist or is inactive.
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex flex-1 h-full flex-col">
        <Header />
        <div className="flex-1 overflow-hidden">
          <main className="h-[calc(100vh-64px)] overflow-auto px-6 py-5">{children}</main>
        </div>
      </div>
    </div>
  );
}
