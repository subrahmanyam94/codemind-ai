import type { Metadata } from "next";
import { getServerReviews } from "@/lib/api-server";
import { ReviewExplorer } from "@/components/review-explorer";

export const metadata: Metadata = { title: "Code Reviews" };

export const dynamic = "force-dynamic";

export default async function ReviewsPage({ searchParams }: PageProps<"/reviews">) {
  const [{ pr }, reviews] = await Promise.all([searchParams, getServerReviews()]);
  const requested = Number(Array.isArray(pr) ? pr[0] : pr);
  const initial = reviews.some((r) => r.number === requested) ? requested : reviews[0]?.number;

  return <ReviewExplorer reviews={reviews} initialPr={initial} />;
}
