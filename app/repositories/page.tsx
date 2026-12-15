import type { Metadata } from "next";
import Link from "next/link";
import { Link2 } from "lucide-react";
import { getRepositories } from "@/lib/api";
import { PageHeader, buttonPrimary } from "@/components/ui";
import { RepositoryTable } from "@/components/repository-table";

export const metadata: Metadata = { title: "Repositories" };

export default async function RepositoriesPage() {
  const repositories = await getRepositories();
  return (
    <>
      <PageHeader
        title="Repositories"
        description="Tracked repositories, primary programming languages, and GitHub App connection status."
        actions={
          <Link href="/settings" className={buttonPrimary}>
            <Link2 className="size-4" aria-hidden="true" />
            Connect Repository
          </Link>
        }
      />
      <RepositoryTable repositories={repositories} />
    </>
  );
}
