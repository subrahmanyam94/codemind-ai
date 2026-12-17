
import type { Metadata } from "next";
import { getServerRepositories } from "@/lib/api-server";
import { PageHeader } from "@/components/ui";
import { RepositoryTable } from "@/components/repository-table";
import { ConnectRepositoryForm } from "@/components/connect-repository-form";

export const metadata: Metadata = { title: "Repositories" };

export const dynamic = "force-dynamic";

export default async function RepositoriesPage() {
  // Fetch repositories with the signed-in user session; never call getRepositories without a token.
  const repositories = await getServerRepositories();

  return (
    <>
      <PageHeader
        title="Repositories"
        description="Connect and inspect your GitHub repositories."
      />

      <ConnectRepositoryForm />

      <RepositoryTable repositories={repositories} />
    </>
  );
}
