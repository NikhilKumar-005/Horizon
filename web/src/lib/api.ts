import type { components } from "./api-types";

type Schemas = components["schemas"];

export type MatchingMode = Schemas["DiscoverRequestPayload"]["mode"];
export type UserSummary = Schemas["UserSummary"];
export type DiscoveryQuotaStatus = Schemas["DiscoveryQuotaStatus"];
export type MeResponse = Schemas["MeResponse"];
export type SectionPrivacyConfig = Schemas["SectionPrivacyConfig"];
export interface DiscoveryRunResponse extends Omit<Schemas["DiscoveryRunResponse"], "matches"> {
  matches: UserFacingMatchCard[];
}

export interface HealthInfo {
  status: string;
  demo_mode: boolean;
  lab_enabled: boolean;
  allowed_domains: string[];
}

export interface DemoAccountSummary {
  user_id: string;
  display_name: string;
  university_email: string;
  note: string;
}

export interface OnboardingQuestion {
  id: string;
  required: boolean;
  section: string;
  kind: string;
  prompt: string;
  helper?: string;
  [key: string]: unknown;
}

export interface OnboardingStateResponse {
  done: boolean;
  question: OnboardingQuestion | null;
  learned_summary: Schemas["LearnedItem"][];
  completion: Schemas["CompletionSummary"];
}

export interface ProfileResponse extends Omit<Schemas["ProfileResponse"], "interests" | "values_and_philosophy" | "coping_and_regulation" | "communication" | "goals" | "availability" | "life_lessons"> {
  interests: { name: string; category: string; curiosity_level: "casual" | "active_hobby" | "deep_dive" }[];
  values_and_philosophy: { dimension: string; summary: string; stance: number }[];
  coping_and_regulation?: {
    stress_response: { primary_mode: string; description: string };
    desired_support_from_others: { primary_style: string; description: string };
    conflict_style: { disposition: string; description: string };
  } | null;
  communication?: {
    cadence: string;
    channels: string[];
    directness: string;
    social_battery: string;
  } | null;
  goals: {
    title: string;
    category: string;
    timeframe: string;
    skills_offered: string[];
    complementary_skills_needed: string[];
  }[];
  availability?: {
    weekly_hours_capacity: number;
    preferred_windows: string[];
  } | null;
  life_lessons: {
    lesson: string;
    theme: string;
    share_with_matches: boolean;
  }[];
}

export interface DiscoveryCardContent {
  headline: string;
  target_name: string;
  target_headline?: string | null;
  shared_ground: string[];
  aligned_perspectives: string[];
  complementary_dynamics: string[];
  practical_readiness: string[];
  differences_worth_exploring: string[];
  conversation_starters: string[];
  shared_life_insight?: string | null;
  transparency_note: string;
}

export interface UserFacingMatchCard extends Omit<Schemas["UserFacingMatchCard"], "card"> {
  card: DiscoveryCardContent;
}

export interface SavedMatchItem extends Omit<Schemas["SavedMatchItem"], "card"> {
  card: DiscoveryCardContent;
}

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, message: string, detail?: unknown) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const detail = data?.detail;
    const msg =
      typeof detail === "string"
        ? detail
        : detail?.message ?? `Request failed (${res.status})`;
    throw new ApiError(res.status, msg, detail);
  }
  return data as T;
}

export const api = {
  getHealth: () => request<HealthInfo>("/api/health"),
  requestCode: (university_email: string, display_name?: string) =>
    request<{ university_email: string; demo_mode: boolean; demo_code: string; message: string }>(
      "/api/auth/request-code",
      { method: "POST", body: JSON.stringify({ university_email, display_name }) }
    ),
  verifyCode: (university_email: string, code: string, display_name?: string) =>
    request<{ user: UserSummary; is_new_user: boolean }>("/api/auth/verify", {
      method: "POST",
      body: JSON.stringify({ university_email, code, display_name }),
    }),
  getDemoAccounts: () => request<{ accounts: DemoAccountSummary[] }>("/api/auth/demo-accounts"),
  demoLogin: (user_id: string) =>
    request<{ user: UserSummary }>("/api/auth/demo-login", {
      method: "POST",
      body: JSON.stringify({ user_id }),
    }),
  logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
  getMe: () => request<MeResponse>("/api/me"),
  getOnboardingNext: () => request<OnboardingStateResponse>("/api/onboarding/next"),
  answerOnboarding: (question_id: string, answer: Record<string, unknown>, skip = false) =>
    request<OnboardingStateResponse>("/api/onboarding/answer", {
      method: "POST",
      body: JSON.stringify({ question_id, answer, skip }),
    }),
  getProfile: () => request<ProfileResponse>("/api/profile"),
  patchProfile: (patch: Record<string, unknown>) =>
    request<ProfileResponse>("/api/profile", {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteMyData: () => request<ProfileResponse>("/api/profile/data", { method: "DELETE" }),
  deleteAccount: () => request<{ deleted: boolean }>("/api/account", { method: "DELETE" }),
  discover: (mode: MatchingMode, confirm = true) =>
    request<DiscoveryRunResponse>("/api/discover", {
      method: "POST",
      body: JSON.stringify({ mode, confirm }),
    }),
  getLatestDiscovery: () => request<DiscoveryRunResponse>("/api/discover/latest"),
  getSavedMatches: () => request<SavedMatchItem[]>("/api/matches"),
  saveMatch: (matched_user_id: string, mode: MatchingMode, discovery_run_id?: string | null) =>
    request<SavedMatchItem>("/api/matches", {
      method: "POST",
      body: JSON.stringify({ matched_user_id, mode, discovery_run_id }),
    }),
  removeSavedMatch: (matched_user_id: string) =>
    request<{ removed: boolean }>(`/api/matches/${encodeURIComponent(matched_user_id)}`, {
      method: "DELETE",
    }),
};
