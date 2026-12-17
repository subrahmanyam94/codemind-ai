export type Severity = "critical" | "high" | "medium" | "low" | "none";
export type RepoStatus = "connected" | "indexing" | "not_connected";

export interface Repository {
  name: string;
  languages: string[];
  status: RepoStatus;
  lastActivity: string;
  learnedRules: number;
}

export interface ReviewFinding {
  location: string;
  severity: Severity;
  message: string;
  rule: string;
}

export interface Review {
  number: number;
  title: string;
  author: string;
  repository: string;
  language: string;
  severity: Severity;
  summary: string;
  reviewedAgo: string;
  findings: ReviewFinding[];
}

export interface Metrics {
  pullRequestsReviewed: number;
  pullRequestsTrend: string;
  issuesDetected: number;
  criticalIssues: number;
  connectedRepositories: number;
  languages: number;
  learnedConventions: number;
}

export interface ConventionMemory {
  id: number;
  category: string;
  confidence: number;
  title: string;
  description: string;
  reinforcements: number;
}

export interface ScopedMemory {
  title: string;
  scope: string;
  description: string;
}

export interface MemoryDecision {
  pr: string;
  decision: string;
  impact: string;
}

export interface MemorySnapshot {
  conventions: ConventionMemory[];
  repositoryMemories: ScopedMemory[];
  languagePreferences: ScopedMemory[];
  decisions: MemoryDecision[];
}

export interface MemoryHighlight {
  scope: string;
  confidence: number;
  text: string;
}
