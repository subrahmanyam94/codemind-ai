
import type { Metadata } from "next";
import { getRepositories } from "@/lib/api";
import { PageHeader } from "@/components/ui";
import { RepositoryTable } from "@/components/repository-table";
import { ConnectRepositoryForm } from "@/components/connect-repository-form";

export const metadata: Metadata = { title: "Repositories" };

export default async function RepositoriesPage() {
  const repositories = await getRepositories();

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
