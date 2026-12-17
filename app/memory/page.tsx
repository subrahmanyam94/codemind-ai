import type { Metadata } from "next";
import { getServerMemory } from "@/lib/api-server";
import { PageHeader } from "@/components/ui";
import { MemoryTabs } from "@/components/memory-tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Hindsight Memory" };

export default async function MemoryPage() {
  const memory = await getServerMemory();
  return (
    <>
      <PageHeader
        title="Hindsight Memory"
        description="Persistent team conventions, repository-specific memories, language preferences, and historical decisions."
      />
      <MemoryTabs memory={memory} />
    </>
  );
}
