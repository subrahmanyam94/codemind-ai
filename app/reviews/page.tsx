import type { Metadata } from "next";
import { getReviews } from "@/lib/api";
import { ReviewExplorer } from "@/components/review-explorer";

export const metadata: Metadata = { title: "Code Reviews" };

export default async function ReviewsPage({ searchParams }: PageProps<"/reviews">) {
  const [{ pr }, reviews] = await Promise.all([searchParams, getReviews()]);
  const requested = Number(Array.isArray(pr) ? pr[0] : pr);
  const initial = reviews.some((r) => r.number === requested) ? requested : reviews[0]?.number;

  return <ReviewExplorer reviews={reviews} initialPr={initial} />;
}
