import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  getMemory,
  getMemoryHighlights,
  getMetrics,
  getRepositories,
  getReviews,
} from "@/lib/api";

async function getAccessToken() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new Error("Your session has expired. Sign in again.");
  }
  return data.session.access_token;
}

export async function getServerMetrics() {
  return getMetrics(await getAccessToken());
}

export async function getServerRepositories() {
  return getRepositories(await getAccessToken());
}

export async function getServerReviews() {
  return getReviews(await getAccessToken());
}

export async function getServerMemory() {
  return getMemory(await getAccessToken());
}

export async function getServerMemoryHighlights() {
  return getMemoryHighlights(await getAccessToken());
}
