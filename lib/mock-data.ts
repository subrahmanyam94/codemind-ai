import type {
  MemoryHighlight,
  MemorySnapshot,
  Metrics,
  Repository,
  Review,
} from "./types";

export const mockMetrics: Metrics = {
  pullRequestsReviewed: 248,
  pullRequestsTrend: "+18% this month",
  issuesDetected: 573,
  criticalIssues: 12,
  connectedRepositories: 4,
  languages: 8,
  learnedConventions: 36,
};

export const mockRepositories: Repository[] = [
  { name: "acme/backend-api", languages: ["Python", "TypeScript"], status: "connected", lastActivity: "Updated 12 minutes ago", learnedRules: 14 },
  { name: "acme/frontend-app", languages: ["TypeScript", "JavaScript"], status: "connected", lastActivity: "Updated 35 minutes ago", learnedRules: 11 },
  { name: "acme/data-pipeline", languages: ["Python", "SQL"], status: "indexing", lastActivity: "Indexing in progress", learnedRules: 7 },
  { name: "acme/legacy-services", languages: ["Java", "Go"], status: "not_connected", lastActivity: "Not connected", learnedRules: 0 },
];

export const mockReviews: Review[] = [
  {
    number: 142, title: "Add authentication middleware", author: "alex_dev",
    repository: "acme/backend-api", language: "Python", severity: "high",
    summary: "Potential security and validation issues", reviewedAgo: "12 minutes ago",
    findings: [
      { location: "app/auth/middleware.py:42", severity: "high", message: "Authentication token expiration is not validated before accepting the request.", rule: "Always validate token expiration." },
      { location: "app/auth/middleware.py:67", severity: "medium", message: "Consider handling missing authorization headers explicitly.", rule: "Return consistent authentication errors." },
    ],
  },
  {
    number: 139, title: "Optimize dashboard data fetching", author: "sarah_codes",
    repository: "acme/frontend-app", language: "TypeScript", severity: "medium",
    summary: "Performance and code consistency suggestions", reviewedAgo: "1 hour ago",
    findings: [
      { location: "src/hooks/useDashboard.ts:28", severity: "medium", message: "Independent requests can run concurrently instead of sequentially.", rule: "Parallelize independent API requests." },
      { location: "src/hooks/useDashboard.ts:51", severity: "low", message: "Consider defining an explicit return type for this hook.", rule: "Prefer explicit public return types." },
    ],
  },
  {
    number: 136, title: "Fix database connection handling", author: "jordan_dev",
    repository: "acme/backend-api", language: "Python", severity: "critical",
    summary: "Potential resource leak", reviewedAgo: "3 hours ago",
    findings: [
      { location: "app/database/connection.py:83", severity: "critical", message: "Database connections may remain open if an exception occurs.", rule: "Release resources using context managers." },
    ],
  },
  {
    number: 131, title: "Improve data transformation pipeline", author: "morgan_ai",
    repository: "acme/data-pipeline", language: "Python", severity: "low",
    summary: "Minor maintainability improvements", reviewedAgo: "Yesterday",
    findings: [
      { location: "pipeline/transform.py:19", severity: "low", message: "This transformation function could be split into smaller reusable functions.", rule: "Keep transformation functions focused." },
    ],
  },
];

export const mockDashboardHighlights: MemoryHighlight[] = [
  { scope: "TEAM-WIDE", confidence: 96, text: "Use structured logging instead of print statements in backend services." },
  { scope: "PYTHON · BACKEND-API", confidence: 93, text: "Use context managers for database connections and file operations." },
  { scope: "TYPESCRIPT · FRONTEND-APP", confidence: 91, text: "Prefer explicit interfaces for shared API response structures." },
];

export const mockMemory: MemorySnapshot = {
  conventions: [
    { id: 1, category: "Code Quality", confidence: 96, title: "Structured logging", description: "Use structured logging instead of print statements in production backend services.", reinforcements: 24 },
    { id: 2, category: "Python", confidence: 94, title: "Context managers", description: "Use context managers to manage database connections, files, and other resources.", reinforcements: 19 },
    { id: 3, category: "TypeScript", confidence: 91, title: "Explicit API interfaces", description: "Define reusable TypeScript interfaces for shared API request and response structures.", reinforcements: 16 },
    { id: 4, category: "Security", confidence: 97, title: "Input validation", description: "Validate and sanitize external input at application boundaries.", reinforcements: 27 },
  ],
  repositoryMemories: [
    { title: "Backend API conventions", scope: "acme/backend-api", description: "Prefer dependency injection for database access and keep route handlers thin." },
    { title: "Frontend component conventions", scope: "acme/frontend-app", description: "Keep shared UI components reusable and use explicit prop types." },
  ],
  languagePreferences: [
    { title: "Python preferences", scope: "PYTHON", description: "Prefer type hints, descriptive function names, and focused functions." },
    { title: "TypeScript preferences", scope: "TYPESCRIPT", description: "Prefer strict typing, interfaces for shared contracts, and avoid unnecessary any types." },
    { title: "JavaScript preferences", scope: "JAVASCRIPT", description: "Prefer const by default and use async/await for asynchronous workflows." },
  ],
  decisions: [
    { pr: "PR #142 · backend-api", decision: "Accepted", impact: "Reinforced the team's authentication token validation convention." },
    { pr: "PR #139 · frontend-app", decision: "Accepted", impact: "Strengthened the preference for explicit TypeScript return types." },
    { pr: "PR #136 · backend-api", decision: "Modified", impact: "Updated the database resource-management recommendation." },
  ],
};
