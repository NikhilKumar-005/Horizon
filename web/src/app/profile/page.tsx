"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Lock, Plus, Trash2, X } from "lucide-react";
import { api, ApiError, type MatchingMode, type SectionPrivacyConfig } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { BrandLoadingScreen } from "@/components/ui/skeleton";

const MODE_OPTIONS: { value: MatchingMode; label: string }[] = [
  { value: "friendship", label: "Thoughtful friendships" },
  { value: "study_partner", label: "Focused study partners" },
  { value: "project_collaborator", label: "Project collaborators" },
  { value: "creative_partner", label: "Creative partners" },
  { value: "professional_networking", label: "Peer & career mentorship" },
];

const PRIVACY_LABELS: { key: string; label: string; description: string }[] = [
  { key: "interests", label: "Interests & curiosities", description: "Topics you enjoy exploring." },
  { key: "values_and_philosophy", label: "Values & philosophy", description: "Your stances on craft, learning, and reflection." },
  { key: "coping_and_regulation", label: "Stress & conflict style", description: "How you recharge and handle disagreements." },
  { key: "communication", label: "Communication rhythm", description: "Preferred cadence and channels." },
  { key: "goals", label: "Goals & skills", description: "Projects you're working on and complementary strengths." },
  { key: "availability", label: "Weekly schedule", description: "Windows when you're free to meet." },
  { key: "mbti", label: "Personality reflection", description: "HORIZON's 16-item reflection patterns." },
  { key: "life_lessons", label: "Shared life lesson", description: "A short personal reflection you chose to include." },
];

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: api.getProfile,
    retry: false,
  });

  const [displayName, setDisplayName] = useState("");
  const [campus, setCampus] = useState("");
  const [department, setDepartment] = useState("");
  const [modePref, setModePref] = useState<"hybrid" | "in_person" | "remote">("hybrid");
  const [bioHeadline, setBioHeadline] = useState("");
  const [modes, setModes] = useState<MatchingMode[]>([]);
  const [interests, setInterests] = useState<
    { name: string; category: string; curiosity_level: "casual" | "active_hobby" | "deep_dive" }[]
  >([]);
  const [newInterest, setNewInterest] = useState("");
  const [values, setValues] = useState<{ dimension: string; summary: string; stance: number }[]>([]);
  const [stressMode, setStressMode] = useState("needs_space_first");
  const [supportStyle, setSupportStyle] = useState("patient_sounding_board");
  const [conflictStyle, setConflictStyle] = useState("direct_calm");
  const [cadence, setCadence] = useState("periodic_deep");
  const [channels, setChannels] = useState<string[]>(["async_text"]);
  const [directness, setDirectness] = useState("high_thoughtful");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalCategory, setGoalCategory] = useState("technical_project");
  const [skillsOffered, setSkillsOffered] = useState("");
  const [skillsNeeded, setSkillsNeeded] = useState("");
  const [windows, setWindows] = useState<string[]>([]);
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [lessonText, setLessonText] = useState("");
  const [shareLesson, setShareLesson] = useState(false);
  const [privacy, setPrivacy] = useState<Record<string, SectionPrivacyConfig>>({});

  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<"data" | "account" | null>(null);

  useEffect(() => {
    if (error && (error as ApiError).status === 401) {
      router.push("/auth");
    }
  }, [error, router]);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.user.display_name);
    setCampus(profile.user.campus ?? "");
    setDepartment(profile.user.department ?? "");
    setModePref(profile.mode_preference);
    setBioHeadline(profile.bio_headline ?? "");
    setModes(profile.active_matching_modes);
    setInterests(profile.interests);
    setValues(
      profile.values_and_philosophy.length > 0
        ? profile.values_and_philosophy
        : [
            { dimension: "intellectual_humility", summary: "", stance: 0.5 },
            { dimension: "craftsmanship", summary: "", stance: 0.5 },
          ]
    );
    if (profile.coping_and_regulation) {
      setStressMode(profile.coping_and_regulation.stress_response.primary_mode);
      setSupportStyle(profile.coping_and_regulation.desired_support_from_others.primary_style);
      setConflictStyle(profile.coping_and_regulation.conflict_style.disposition);
    }
    if (profile.communication) {
      setCadence(profile.communication.cadence);
      setChannels(profile.communication.channels);
      setDirectness(profile.communication.directness);
    }
    if (profile.goals.length > 0) {
      setGoalTitle(profile.goals[0].title);
      setGoalCategory(profile.goals[0].category);
      setSkillsOffered(profile.goals[0].skills_offered.map((s) => s.replaceAll("_", " ")).join(", "));
      setSkillsNeeded(profile.goals[0].complementary_skills_needed.map((s) => s.replaceAll("_", " ")).join(", "));
    } else {
      setGoalTitle("");
      setSkillsOffered("");
      setSkillsNeeded("");
    }
    if (profile.availability) {
      setWindows(profile.availability.preferred_windows);
      setWeeklyHours(profile.availability.weekly_hours_capacity);
    }
    if (profile.life_lessons.length > 0) {
      setLessonText(profile.life_lessons[0].lesson);
      setShareLesson(profile.life_lessons[0].share_with_matches);
    } else {
      setLessonText("");
      setShareLesson(false);
    }
    setPrivacy(profile.privacy_settings);
  }, [profile]);

  async function handleSave() {
    if (!displayName.trim()) {
      setSaveError("Display name cannot be blank.");
      return;
    }
    if (modes.length === 0) {
      setSaveError("Keep at least one matching mode active.");
      return;
    }

    setSaving(true);
    setSaveFeedback(null);
    setSaveError(null);
    try {
      const payload: Record<string, unknown> = {
        display_name: displayName.trim(),
        campus: campus.trim(),
        department: department.trim(),
        mode_preference: modePref,
        bio_headline: bioHeadline,
        active_matching_modes: modes,
        interests,
        values_and_philosophy: values.filter((v) => v.dimension),
        coping_and_regulation: {
          stress_response: { primary_mode: stressMode, description: "" },
          desired_support_from_others: { primary_style: supportStyle, description: "" },
          conflict_style: { disposition: conflictStyle, description: "" },
        },
        communication: {
          cadence,
          channels,
          directness,
        },
        goals: goalTitle.trim()
          ? [
              {
                title: goalTitle.trim(),
                category: goalCategory,
                skills_offered: skillsOffered.split(",").map((s) => s.trim()).filter(Boolean),
                complementary_skills_needed: skillsNeeded.split(",").map((s) => s.trim()).filter(Boolean),
              },
            ]
          : [],
        availability: {
          preferred_windows: windows,
          weekly_hours_capacity: weeklyHours,
        },
        life_lessons: lessonText.trim()
          ? [{ lesson: lessonText.trim(), theme: "personal_reflection", share_with_matches: shareLesson }]
          : [],
        privacy_settings: privacy,
      };
      await api.patchProfile(payload);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      await queryClient.invalidateQueries({ queryKey: ["discover-latest"] });
      await queryClient.invalidateQueries({ queryKey: ["saved-matches"] });
      setSaveFeedback("Profile and privacy settings saved.");
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not save profile changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirmed() {
    if (!deleteConfirm) return;
    setSaving(true);
    try {
      if (deleteConfirm === "data") {
        await api.deleteMyData();
        await queryClient.invalidateQueries();
        setSaveFeedback("All profile reflections and saved matches have been deleted.");
        setDeleteConfirm(null);
      } else {
        await api.deleteAccount();
        try {
          window.sessionStorage.removeItem("horizon-has-session");
        } catch {
          // Ignore
        }
        queryClient.clear();
        router.push("/");
      }
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not complete deletion.");
      setDeleteConfirm(null);
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) {
    return <BrandLoadingScreen label="Loading your profile" cards={2} />;
  }

  if (error && (error as ApiError).status !== 401) {
    return (
      <div
        role="alert"
        className="rounded-[20px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-6 space-y-3"
      >
        <p className="text-sm font-semibold text-[var(--danger)]">
          Could not load your profile details.
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!profile) return null;

  const toggleArr = <T extends string>(arr: T[], val: T, setter: (next: T[]) => void) => {
    setter(arr.includes(val) ? arr.filter((i) => i !== val) : [...arr, val]);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            My profile
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
            {profile.completion.message}
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} size="lg" className="shrink-0">
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Saving..." : "Save changes"}</span>
        </Button>
      </header>

      {saveFeedback && (
        <div
          role="status"
          className="rounded-[12px] border border-[var(--status-warm)]/35 bg-[var(--status-warm-soft)] px-4 py-3 text-sm text-[var(--status-warm)]"
        >
          {saveFeedback}
        </div>
      )}
      {saveError && (
        <div
          role="alert"
          className="rounded-[12px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
        >
          {saveError}
        </div>
      )}

      {/* Identity & modes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Identity &amp; what you&apos;re looking for</CardTitle>
          <CardDescription className="break-words [overflow-wrap:anywhere]">
            {profile.user.university} · {profile.user.university_email}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="min-w-0">
              <Label htmlFor="prof-name">Display name</Label>
              <Input
                id="prof-name"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (saveError) setSaveError(null);
                }}
              />
            </div>
            <div className="min-w-0">
              <Label htmlFor="prof-campus">Campus</Label>
              <Input id="prof-campus" value={campus} onChange={(e) => setCampus(e.target.value)} />
            </div>
            <div className="min-w-0">
              <Label htmlFor="prof-dept">Department</Label>
              <Input id="prof-dept" value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
          </div>

          <div>
            <Label htmlFor="prof-bio">What&apos;s keeping you curious lately (optional)</Label>
            <Input
              id="prof-bio"
              value={bioHeadline}
              onChange={(e) => setBioHeadline(e.target.value)}
              placeholder="A brief introduction line..."
            />
          </div>

          <div>
            <Label htmlFor="prof-mode-pref">Interaction preference</Label>
            <select
              id="prof-mode-pref"
              value={modePref}
              onChange={(e) => setModePref(e.target.value as "hybrid" | "in_person" | "remote")}
              className="w-full sm:w-auto min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
            >
              <option value="hybrid">Hybrid (in person or online)</option>
              <option value="in_person">In person on campus</option>
              <option value="remote">Remote / async</option>
            </select>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[var(--text-primary)] mb-1">
              Matching modes opted into
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {MODE_OPTIONS.map((m) => {
                const active = modes.includes(m.value);
                return (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleArr(modes, m.value, setModes)}
                    className={`min-h-[44px] rounded-[10px] px-3.5 py-2 text-sm border text-left inline-flex items-center justify-between gap-2 interactive-press cursor-pointer ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--text-primary)] border-[var(--accent-ink)] font-semibold"
                        : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] font-medium"
                    }`}
                  >
                    <span>{m.label}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </CardContent>
      </Card>

      {/* Interests & Values */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Interests &amp; values</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label>Interests</Label>
            {interests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {interests.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex min-h-[34px] max-w-full items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-3 pr-1 py-0.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <span className="truncate">{item.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => setInterests((prev) => prev.filter((i) => i.name !== item.name))}
                      className="inline-flex min-h-[28px] min-w-[28px] shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-primary)] interactive-press cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">No interests listed yet.</p>
            )}
            <div className="flex gap-2">
              <Input
                aria-label="Add interest"
                placeholder="Add an interest..."
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
              />
              <Button
                variant="secondary"
                className="shrink-0"
                onClick={() => {
                  const trimmed = newInterest.trim();
                  if (trimmed && !interests.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) {
                    setInterests((prev) => [...prev, { name: trimmed, category: "general", curiosity_level: "active_hobby" }]);
                    setNewInterest("");
                  }
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add</span>
              </Button>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
            <Label className="mb-0">Values &amp; philosophy</Label>
            <div className="divide-y divide-[var(--border-subtle)]">
              {values.map((val, idx) => (
                <div key={val.dimension} className="py-4 first:pt-2 last:pb-0 space-y-2.5">
                  <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold capitalize">
                    <span>{val.dimension.replaceAll("_", " ")}</span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {val.stance >= 0.3 ? "Strongly leans toward" : val.stance <= -0.3 ? "Leans opposite" : "Balanced"}
                    </span>
                  </div>
                  <Slider
                    aria-label={`${val.dimension.replaceAll("_", " ")} stance`}
                    min={-1}
                    max={1}
                    step={0.1}
                    value={[val.stance]}
                    onValueChange={(vals) => {
                      const next = [...values];
                      next[idx] = { ...val, stance: vals[0] ?? 0 };
                      setValues(next);
                    }}
                  />
                  <Input
                    aria-label={`${val.dimension.replaceAll("_", " ")} private note`}
                    placeholder="Optional personal note (private)"
                    value={val.summary}
                    onChange={(e) => {
                      const next = [...values];
                      next[idx] = { ...val, summary: e.target.value };
                      setValues(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Coping, Communication, Goals, Availability, Life lesson */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Rhythm, goals &amp; reflection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="min-w-0">
              <Label htmlFor="prof-stress">Under stress</Label>
              <select
                id="prof-stress"
                value={stressMode}
                onChange={(e) => setStressMode(e.target.value)}
                className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
              >
                <option value="needs_space_first">Needs quiet space first</option>
                <option value="immediate_dialogue">Immediate dialogue</option>
                <option value="structured_analysis">Structured analysis</option>
                <option value="distraction_action">Movement / action</option>
              </select>
            </div>
            <div className="min-w-0">
              <Label htmlFor="prof-support">Support appreciated</Label>
              <select
                id="prof-support"
                value={supportStyle}
                onChange={(e) => setSupportStyle(e.target.value)}
                className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
              >
                <option value="patient_sounding_board">Patient sounding board</option>
                <option value="active_problem_solving">Active problem solving</option>
                <option value="space_and_silence">Quiet companionship</option>
                <option value="grounding_companionship">Grounding presence</option>
              </select>
            </div>
            <div className="min-w-0">
              <Label htmlFor="prof-conflict">Handling disagreement</Label>
              <select
                id="prof-conflict"
                value={conflictStyle}
                onChange={(e) => setConflictStyle(e.target.value)}
                className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
              >
                <option value="direct_calm">Direct &amp; calm</option>
                <option value="deliberative_pause">Deliberative pause</option>
                <option value="gentle_async">Gentle async reflection</option>
                <option value="immediate_confrontation">Immediate confrontation</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <Label htmlFor="prof-cadence">Communication cadence</Label>
              <select
                id="prof-cadence"
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
                className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
              >
                <option value="periodic_deep">Periodic deep conversations</option>
                <option value="daily_casual">Daily casual check-ins</option>
                <option value="event_driven">Event / milestone driven</option>
              </select>
            </div>
            <div className="min-w-0">
              <Label htmlFor="prof-directness">Directness</Label>
              <select
                id="prof-directness"
                value={directness}
                onChange={(e) => setDirectness(e.target.value)}
                className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
              >
                <option value="high_thoughtful">Direct &amp; thoughtful</option>
                <option value="diplomatic_indirect">Gentle &amp; diplomatic</option>
                <option value="high_blunt">Candid &amp; blunt</option>
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="prof-goal-title">Current goal (optional)</Label>
                <Input
                  id="prof-goal-title"
                  placeholder="e.g., Build a campus acoustics tool"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="prof-goal-cat">Goal category</Label>
                <select
                  id="prof-goal-cat"
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value)}
                  className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
                >
                  <option value="technical_project">Technical project</option>
                  <option value="creative">Creative</option>
                  <option value="academic">Academic</option>
                  <option value="career">Career</option>
                  <option value="personal_growth">Personal growth</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="prof-skills-off">Skills offered (comma-separated)</Label>
                <Input
                  id="prof-skills-off"
                  value={skillsOffered}
                  onChange={(e) => setSkillsOffered(e.target.value)}
                  placeholder="machine learning, python backend"
                />
              </div>
              <div>
                <Label htmlFor="prof-skills-need">Complementary skills welcomed</Label>
                <Input
                  id="prof-skills-need"
                  value={skillsNeeded}
                  onChange={(e) => setSkillsNeeded(e.target.value)}
                  placeholder="audio engineering, ui ux"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
            <Label htmlFor="prof-lesson">Life lesson reflection (optional)</Label>
            <Textarea
              id="prof-lesson"
              value={lessonText}
              onChange={(e) => setLessonText(e.target.value)}
              placeholder="A small lesson you've learned along the way..."
            />
            <div className="flex min-h-[48px] items-center justify-between gap-4 rounded-[12px] bg-[var(--bg-subtle)]/60 p-3.5">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Allow this lesson to appear on match cards
              </span>
              <Switch
                aria-label="Allow life lesson on match cards"
                checked={shareLesson}
                onCheckedChange={setShareLesson}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                16-item personality reflection:{" "}
                {profile.mbti ? (
                  <span className="font-mono-code text-[var(--accent-ink)] tabular-nums">
                    {profile.mbti.type_code} ({profile.mbti.answered_count}/{profile.mbti.total_questions})
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)]">Not completed yet</span>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                HORIZON-developed reflection for conversational discovery; not an official MBTI instrument.
              </p>
            </div>
            <Link
              href="/onboarding"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--accent-ink)] hover:underline px-2"
            >
              Continue / update in guided chat
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Per-section Privacy Controls */}
      <Card id="privacy">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
            <CardTitle className="text-xl">Per-section privacy controls</CardTitle>
          </div>
          <CardDescription>
            Two independent switches per section: choose whether HORIZON uses a section to find compatible people, and separately whether details from that section appear on match cards.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="divide-y divide-[var(--border-subtle)]">
            {PRIVACY_LABELS.map((sec) => {
              const cfg = privacy[sec.key] ?? { use_for_matching: true, show_on_match_cards: true };
              return (
                <div
                  key={sec.key}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{sec.label}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{sec.description}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-5 shrink-0">
                    <label className="flex min-h-[44px] items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                      <Switch
                        aria-label={`Use ${sec.label} for matching`}
                        checked={cfg.use_for_matching}
                        onCheckedChange={(checked) =>
                          setPrivacy((prev) => ({
                            ...prev,
                            [sec.key]: { ...cfg, use_for_matching: checked },
                          }))
                        }
                      />
                      <span>Use for matching</span>
                    </label>
                    <label className="flex min-h-[44px] items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                      <Switch
                        aria-label={`Show ${sec.label} on match cards`}
                        checked={cfg.show_on_match_cards}
                        onCheckedChange={(checked) =>
                          setPrivacy((prev) => ({
                            ...prev,
                            [sec.key]: { ...cfg, show_on_match_cards: checked },
                          }))
                        }
                      />
                      <span>Show on match cards</span>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save privacy & profile"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-[var(--danger)]/35">
        <CardHeader>
          <CardTitle className="text-xl text-[var(--danger)]">Delete data or account</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm("data")}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete my data</span>
          </Button>
          <Button variant="danger" onClick={() => setDeleteConfirm("account")}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete my account</span>
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteConfirm !== null} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <DialogContent>
          <DialogTitle>
            {deleteConfirm === "account" ? "Delete your account permanently?" : "Delete your profile data?"}
          </DialogTitle>
          <DialogDescription>
            {deleteConfirm === "account"
              ? "Your account, profile, sessions, discovery history, and saved matches will be permanently removed."
              : "Your profile reflections, onboarding answers, and saved matches will be cleared."}
          </DialogDescription>
          <div className="flex justify-end gap-3 pt-6">
            <Button variant="ghost" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteConfirmed} disabled={saving}>
              Confirm delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
