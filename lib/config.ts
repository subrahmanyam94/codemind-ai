export const API_BASE_URL =
  process.env.NEXT_PUBLIC_CODEMIND_API_URL?.trim().replace(/\/$/, "") ?? "";

export const USING_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";
export const API_CONFIGURED = API_BASE_URL.length > 0;

export const API_ENDPOINTS = {
  metrics: "/api/v1/metrics",
  repositories: "/api/v1/repositories",
  reviews: "/api/v1/reviews",
  memory: "/api/v1/memory",
  memoryHighlights: "/api/v1/memory/highlights",
  reviewCode: "/api/v1/review-code",
  approveConvention: "/api/v1/memory/approve",
  rejectRecommendation: "/api/v1/memory/reject",
  proposeFix: "/api/v1/repositories/propose-fix",
  createFixPullRequest: "/api/v1/repositories/create-fix-pr",
} as const;
