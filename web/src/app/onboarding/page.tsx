"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Info, Sparkles } from "lucide-react";
import { api, ApiError, type OnboardingQuestion } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const MBTI_SCALE_LABELS = [
  "Strongly A",
  "Leaning A",
  "Balanced",
  "Leaning B",
  "Strongly B",
];

export default function OnboardingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: me, isLoading: meLoading, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

  const { data: state, isLoading, error } = useQuery({
    queryKey: ["onboarding"],
    queryFn: api.getOnboardingNext,
    enabled: Boolean(me),
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Per-question form state
  const [displayName, setDisplayName] = useState("");
  const [campus, setCampus] = useState("North Campus");
  const [department, setDepartment] = useState("Computer Science");
  const [modePref, setModePref] = useState("hybrid");
  const [selectedModes, setSelectedModes] = useState<string[]>(["friendship"]);
  const [mbtiValue, setMbtiValue] = useState<number>(3);
  const [textVal, setTextVal] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<{ name: string; curiosity_level: string }[]>([]);
  const [customInterest, setCustomInterest] = useState("");
  const [interestDepth, setInterestDepth] = useState("active_hobby");
  const [stance, setStance] = useState<number>(0.4);
  const [summaryNote, setSummaryNote] = useState("");
  const [singleChoice, setSingleChoice] = useState("");
  const [cadence, setCadence] = useState("periodic_deep");
  const [channels, setChannels] = useState<string[]>(["async_text", "in_person"]);
  const [directness, setDirectness] = useState("high_thoughtful");
  const [goalCategory, setGoalCategory] = useState("technical_project");
  const [goalTitle, setGoalTitle] = useState("");
  const [skillsOffered, setSkillsOffered] = useState<string[]>([]);
  const [skillsNeeded, setSkillsNeeded] = useState<string[]>([]);
  const [customSkillOffered, setCustomSkillOffered] = useState("");
  const [customSkillNeeded, setCustomSkillNeeded] = useState("");
  const [windows, setWindows] = useState<string[]>(["weekday_evenings", "weekend_afternoons"]);
  const [weeklyHours, setWeeklyHours] = useState<number>(6);
  const [lessonText, setLessonText] = useState("");
  const [shareLesson, setShareLesson] = useState(false);

  const q: OnboardingQuestion | null = state?.question ?? null;

  useEffect(() => {
    if (meError && (meError as ApiError).status === 401) {
      router.push("/auth");
    }
  }, [meError, router]);

  useEffect(() => {
    if (me?.user?.display_name && !displayName) {
      setDisplayName(me.user.display_name);
    }
  }, [me, displayName]);

  // Reset per-question inputs cleanly when question ID changes
  useEffect(() => {
    setFormError(null);
    setMbtiValue(3);
    setTextVal("");
    setStance(0.4);
    setSummaryNote("");
    setSingleChoice("");
  }, [q?.id]);

  async function submitAnswer(skip = false) {
    if (!q) return;
    setFormError(null);
    setSubmitting(true);

    let answer: Record<string, unknown> = {};
    if (!skip) {
      switch (q.kind) {
        case "identity":
          answer = {
            display_name: displayName,
            campus,
            department,
            mode_preference: modePref,
          };
          break;
        case "multi_choice":
          answer = { modes: selectedModes };
          break;
        case "mbti_likert":
          answer = { value: mbtiValue };
          break;
        case "text":
          answer = { text: textVal };
          break;
        case "interests":
          answer = { interests: selectedInterests };
          break;
        case "value_slider":
          answer = { stance, summary: summaryNote, importance: 0.8 };
          break;
        case "single_choice":
          answer = { value: singleChoice, summary: summaryNote };
          break;
        case "communication":
          answer = { cadence, channels, directness };
          break;
        case "goal_entry":
          answer = { category: goalCategory, title: goalTitle };
          break;
        case "skills_synergy":
          answer = {
            skills_offered: skillsOffered,
            complementary_skills_needed: skillsNeeded,
          };
          break;
        case "availability":
          answer = { preferred_windows: windows, weekly_hours_capacity: weeklyHours };
          break;
        case "life_lesson":
          answer = { lesson: lessonText, share_with_matches: shareLesson };
          break;
      }
    }

    try {
      const nextState = await api.answerOnboarding(q.id, answer, skip);
      queryClient.setQueryData(["onboarding"], nextState);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save your answer.");
    } finally {
      setSubmitting(false);
    }
  }

  if (meLoading || isLoading) {
    return (
      <div className="py-12 text-center text-[var(--text-secondary)]" aria-busy="true">
        Preparing your reflection space...
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-6 text-[var(--danger)]">
        Could not load onboarding right now. Please refresh or try signing in again.
      </div>
    );
  }

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[var(--accent)]">
          Guided reflection · Pause and resume anytime
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          Tell HORIZON who you are — at your own pace
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] editorial-prose">
          {state?.completion.message}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main conversation panel */}
        <div className="lg:col-span-7">
          {state?.done || !q ? (
            <Card>
              <CardContent className="p-8 space-y-5">
                <div className="flex items-center gap-3 text-[var(--status-warm)]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  <span className="font-medium">You&apos;re all caught up</span>
                </div>
                <h2 className="font-serif-display text-2xl font-medium">
                  Your profile is ready for thoughtful discovery.
                </h2>
                <p className="text-sm text-[var(--text-secondary)] editorial-prose">
                  You can always revisit or refine any section, or adjust privacy switches on your profile page.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/discover"
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
                  >
                    <span>Go to Discover</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/profile"
                    className="inline-flex items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Review My Profile
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-[var(--accent)]">
                        {q.required ? "Required" : "Optional — skippable"}
                      </span>
                      {q.kind === "mbti_likert" && (
                        <span className="text-xs text-[var(--text-muted)]">
                          Prompt {String(q.step_index)} of {String(q.total_steps)}
                        </span>
                      )}
                    </div>
                    <CardTitle className="text-2xl leading-snug">{q.prompt}</CardTitle>
                    {q.helper && (
                      <p className="text-sm text-[var(--text-secondary)] pt-2">{q.helper}</p>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-6">
                    {formError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
                      >
                        {formError}
                      </div>
                    )}

                    {/* 1. Identity */}
                    {q.kind === "identity" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="onb-name">Display name</Label>
                          <Input
                            id="onb-name"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Your preferred name"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="onb-campus">Campus</Label>
                            <select
                              id="onb-campus"
                              value={campus}
                              onChange={(e) => setCampus(e.target.value)}
                              className="w-full min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-base text-[var(--text-primary)]"
                            >
                              {((q.campuses as string[]) ?? []).map((c) => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <Label htmlFor="onb-dept">Department / study area</Label>
                            <Input
                              id="onb-dept"
                              list="dept-options"
                              value={department}
                              onChange={(e) => setDepartment(e.target.value)}
                            />
                            <datalist id="dept-options">
                              {((q.departments as string[]) ?? []).map((d) => (
                                <option key={d} value={d} />
                              ))}
                            </datalist>
                          </div>
                        </div>
                        <fieldset className="space-y-2">
                          <legend className="text-sm font-medium text-[var(--text-primary)] mb-1">
                            How do you prefer connecting?
                          </legend>
                          {((q.mode_preferences as { value: string; label: string }[]) ?? []).map((opt) => (
                            <label
                              key={opt.value}
                              className="flex items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-3 cursor-pointer hover:bg-[var(--bg-subtle)]"
                            >
                              <input
                                type="radio"
                                name="mode_preference"
                                value={opt.value}
                                checked={modePref === opt.value}
                                onChange={() => setModePref(opt.value)}
                              />
                              <span className="text-sm text-[var(--text-primary)]">{opt.label}</span>
                            </label>
                          ))}
                        </fieldset>
                      </div>
                    )}

                    {/* 2. Multi-choice matching modes */}
                    {q.kind === "multi_choice" && (
                      <fieldset className="space-y-2.5">
                        <legend className="visually-hidden">Select matching modes</legend>
                        {((q.options as { value: string; label: string; description: string }[]) ?? []).map((opt) => {
                          const checked = selectedModes.includes(opt.value);
                          return (
                            <label
                              key={opt.value}
                              className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                                checked
                                  ? "border-[var(--accent)] bg-[var(--accent-soft)]/60"
                                  : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 hover:bg-[var(--bg-subtle)]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="mt-1"
                                checked={checked}
                                onChange={() => toggleItem(selectedModes, opt.value, setSelectedModes)}
                              />
                              <div>
                                <div className="text-sm font-medium text-[var(--text-primary)]">{opt.label}</div>
                                <div className="text-xs text-[var(--text-secondary)] mt-0.5">{opt.description}</div>
                              </div>
                            </label>
                          );
                        })}
                      </fieldset>
                    )}

                    {/* 3. MBTI Likert 5-point */}
                    {q.kind === "mbti_likert" && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3.5">
                            <div className="text-xs font-medium text-[var(--text-muted)] mb-1">Option A (1)</div>
                            <p className="text-[var(--text-primary)]">{String(q.option_a)}</p>
                          </div>
                          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3.5">
                            <div className="text-xs font-medium text-[var(--text-muted)] mb-1">Option B (5)</div>
                            <p className="text-[var(--text-primary)]">{String(q.option_b)}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-xs text-[var(--text-muted)]">
                            <span>1 · Strongly A</span>
                            <span className="font-medium text-[var(--accent)]">
                              {MBTI_SCALE_LABELS[mbtiValue - 1]} ({mbtiValue})
                            </span>
                            <span>5 · Strongly B</span>
                          </div>
                          <Slider
                            aria-label="Reflection response from 1 (Option A) to 5 (Option B)"
                            min={1}
                            max={5}
                            step={1}
                            value={[mbtiValue]}
                            onValueChange={(vals) => setMbtiValue(vals[0] ?? 3)}
                          />
                          <div className="grid grid-cols-5 gap-2 pt-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setMbtiValue(n)}
                                className={`rounded-lg py-2 text-sm font-medium border transition-colors ${
                                  mbtiValue === n
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]"
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-[var(--text-muted)] flex gap-2 items-start rounded-lg bg-[var(--bg-subtle)]/60 p-3">
                          <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            HORIZON-developed assessment for conversational discovery — not an official Myers-Briggs Type Indicator instrument.
                          </span>
                        </p>
                      </div>
                    )}

                    {/* 4. Free text bio */}
                    {q.kind === "text" && (
                      <div>
                        <Label htmlFor="onb-text">Your note</Label>
                        <Textarea
                          id="onb-text"
                          placeholder={String(q.placeholder ?? "Write a short thought...")}
                          value={textVal}
                          onChange={(e) => setTextVal(e.target.value)}
                        />
                      </div>
                    )}

                    {/* 5. Interests */}
                    {q.kind === "interests" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          {((q.suggestions as string[]) ?? []).map((tag) => {
                            const active = selectedInterests.some((i) => i.name === tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => {
                                  if (active) {
                                    setSelectedInterests((prev) => prev.filter((i) => i.name !== tag));
                                  } else {
                                    setSelectedInterests((prev) => [...prev, { name: tag, curiosity_level: interestDepth }]);
                                  }
                                }}
                                className={`rounded-full px-3.5 py-1.5 text-sm border transition-colors ${
                                  active
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]"
                                }`}
                              >
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <Input
                            aria-label="Add another interest"
                            placeholder="Add another topic..."
                            value={customInterest}
                            onChange={(e) => setCustomInterest(e.target.value)}
                          />
                          <select
                            aria-label="Curiosity depth"
                            value={interestDepth}
                            onChange={(e) => setInterestDepth(e.target.value)}
                            className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm"
                          >
                            {((q.curiosity_levels as { value: string; label: string }[]) ?? []).map((lvl) => (
                              <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                            ))}
                          </select>
                          <Button
                            variant="secondary"
                            onClick={() => {
                              const trimmed = customInterest.trim();
                              if (trimmed && !selectedInterests.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) {
                                setSelectedInterests((prev) => [...prev, { name: trimmed, curiosity_level: interestDepth }]);
                                setCustomInterest("");
                              }
                            }}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* 6. Value slider */}
                    {q.kind === "value_slider" && (
                      <div className="space-y-4">
                        <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                          <span>{String(q.left_label)}</span>
                          <span>{String(q.right_label)}</span>
                        </div>
                        <Slider
                          aria-label="Personal value stance"
                          min={-1}
                          max={1}
                          step={0.1}
                          value={[stance]}
                          onValueChange={(vals) => setStance(vals[0] ?? 0)}
                        />
                        <div>
                          <Label htmlFor="onb-value-note">Optional personal note (kept private)</Label>
                          <Input
                            id="onb-value-note"
                            placeholder="A phrase in your own words..."
                            value={summaryNote}
                            onChange={(e) => setSummaryNote(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    {/* 7. Single choice */}
                    {q.kind === "single_choice" && (
                      <fieldset className="space-y-2.5">
                        <legend className="visually-hidden">{q.prompt}</legend>
                        {((q.options as { value: string; label: string; description: string }[]) ?? []).map((opt) => (
                          <label
                            key={opt.value}
                            className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                              singleChoice === opt.value
                                ? "border-[var(--accent)] bg-[var(--accent-soft)]/60"
                                : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50 hover:bg-[var(--bg-subtle)]"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`choice_${q.id}`}
                              className="mt-1"
                              checked={singleChoice === opt.value}
                              onChange={() => setSingleChoice(opt.value)}
                            />
                            <div>
                              <div className="text-sm font-medium text-[var(--text-primary)]">{opt.label}</div>
                              <div className="text-xs text-[var(--text-secondary)] mt-0.5">{opt.description}</div>
                            </div>
                          </label>
                        ))}
                      </fieldset>
                    )}

                    {/* 8. Communication */}
                    {q.kind === "communication" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="onb-cadence">Cadence</Label>
                          <select
                            id="onb-cadence"
                            value={cadence}
                            onChange={(e) => setCadence(e.target.value)}
                            className="w-full min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm"
                          >
                            {((q.cadences as { value: string; label: string }[]) ?? []).map((c) => (
                              <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                          </select>
                        </div>
                        <fieldset className="space-y-2">
                          <legend className="text-sm font-medium mb-1">Channels you enjoy</legend>
                          <div className="flex flex-wrap gap-2">
                            {((q.channels as { value: string; label: string }[]) ?? []).map((ch) => (
                              <button
                                key={ch.value}
                                type="button"
                                onClick={() => toggleItem(channels, ch.value, setChannels)}
                                className={`rounded-full px-3.5 py-1.5 text-sm border ${
                                  channels.includes(ch.value)
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
                                }`}
                              >
                                {ch.label}
                              </button>
                            ))}
                          </div>
                        </fieldset>
                        <div>
                          <Label htmlFor="onb-directness">Directness</Label>
                          <select
                            id="onb-directness"
                            value={directness}
                            onChange={(e) => setDirectness(e.target.value)}
                            className="w-full min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm"
                          >
                            {((q.directness as { value: string; label: string }[]) ?? []).map((d) => (
                              <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* 9. Goal entry */}
                    {q.kind === "goal_entry" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="onb-goal-cat">Goal area</Label>
                          <select
                            id="onb-goal-cat"
                            value={goalCategory}
                            onChange={(e) => setGoalCategory(e.target.value)}
                            className="w-full min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm"
                          >
                            {((q.categories as { value: string; label: string }[]) ?? []).map((c) => (
                              <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="onb-goal-title">What are you hoping to work on?</Label>
                          <Input
                            id="onb-goal-title"
                            placeholder="e.g., Build a campus acoustics tool or study algorithms deeply"
                            value={goalTitle}
                            onChange={(e) => setGoalTitle(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    {/* 10. Skills synergy */}
                    {q.kind === "skills_synergy" && (
                      <div className="space-y-5">
                        <div className="space-y-2">
                          <Label>Skills you can offer</Label>
                          <div className="flex flex-wrap gap-2">
                            {((q.skill_suggestions as string[]) ?? []).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => toggleItem(skillsOffered, s, setSkillsOffered)}
                                className={`rounded-full px-3 py-1 text-xs border ${
                                  skillsOffered.includes(s)
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
                                }`}
                              >
                                {s.replaceAll("_", " ")}
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-2 pt-1">
                            <Input
                              aria-label="Custom skill offered"
                              placeholder="Add custom skill offered..."
                              value={customSkillOffered}
                              onChange={(e) => setCustomSkillOffered(e.target.value)}
                            />
                            <Button
                              variant="secondary"
                              onClick={() => {
                                const slug = customSkillOffered.trim().toLowerCase().replaceAll(" ", "_");
                                if (slug && !skillsOffered.includes(slug)) {
                                  setSkillsOffered((p) => [...p, slug]);
                                  setCustomSkillOffered("");
                                }
                              }}
                            >
                              Add
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Complementary skills you&apos;d welcome</Label>
                          <div className="flex flex-wrap gap-2">
                            {((q.skill_suggestions as string[]) ?? []).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => toggleItem(skillsNeeded, s, setSkillsNeeded)}
                                className={`rounded-full px-3 py-1 text-xs border ${
                                  skillsNeeded.includes(s)
                                    ? "bg-[var(--status-warm)] text-white border-[var(--status-warm)]"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
                                }`}
                              >
                                {s.replaceAll("_", " ")}
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-2 pt-1">
                            <Input
                              aria-label="Custom skill needed"
                              placeholder="Add custom skill needed..."
                              value={customSkillNeeded}
                              onChange={(e) => setCustomSkillNeeded(e.target.value)}
                            />
                            <Button
                              variant="secondary"
                              onClick={() => {
                                const slug = customSkillNeeded.trim().toLowerCase().replaceAll(" ", "_");
                                if (slug && !skillsNeeded.includes(slug)) {
                                  setSkillsNeeded((p) => [...p, slug]);
                                  setCustomSkillNeeded("");
                                }
                              }}
                            >
                              Add
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 11. Availability */}
                    {q.kind === "availability" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          {((q.windows as { value: string; label: string }[]) ?? []).map((w) => (
                            <button
                              key={w.value}
                              type="button"
                              onClick={() => toggleItem(windows, w.value, setWindows)}
                              className={`rounded-full px-3.5 py-1.5 text-sm border ${
                                windows.includes(w.value)
                                  ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                                  : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)]"
                              }`}
                            >
                              {w.label}
                            </button>
                          ))}
                        </div>
                        <div>
                          <Label htmlFor="onb-hours">Approximate hours per week ({weeklyHours}h)</Label>
                          <Slider
                            aria-label="Approximate hours per week"
                            min={1}
                            max={20}
                            step={1}
                            value={[weeklyHours]}
                            onValueChange={(vals) => setWeeklyHours(vals[0] ?? 6)}
                          />
                        </div>
                      </div>
                    )}

                    {/* 12. Life lesson */}
                    {q.kind === "life_lesson" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="onb-lesson">Your reflection</Label>
                          <Textarea
                            id="onb-lesson"
                            placeholder="e.g., Rushing a piece of music or a friendship dulls the best part of it."
                            value={lessonText}
                            onChange={(e) => setLessonText(e.target.value)}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-4">
                          <div>
                            <div className="text-sm font-medium text-[var(--text-primary)]">
                              Share this reflection on my match cards
                            </div>
                            <div className="text-xs text-[var(--text-secondary)]">
                              Kept private unless you switch this on.
                            </div>
                          </div>
                          <Switch
                            aria-label="Share this reflection on my match cards"
                            checked={shareLesson}
                            onCheckedChange={setShareLesson}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={() => submitAnswer(false)} disabled={submitting}>
                          <span>{submitting ? "Saving..." : "Continue"}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        {!q.required && (
                          <Button variant="ghost" onClick={() => submitAnswer(true)} disabled={submitting}>
                            Prefer not to say
                          </Button>
                        )}
                      </div>

                      {state?.completion.required_complete && (
                        <Link
                          href="/discover"
                          className="text-sm font-medium text-[var(--accent)] hover:underline"
                        >
                          Pause &amp; go to Discover
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Right sidebar: What we've learned about you */}
        <aside className="lg:col-span-5" aria-label="What we have learned about you">
          <Card className="bg-[var(--bg-subtle)]/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <CardTitle className="text-xl">What we&apos;ve learned about you</CardTitle>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Only things you&apos;ve shared so far — never guessed or invented.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {!state?.learned_summary?.length ? (
                <p className="text-sm text-[var(--text-muted)] italic">
                  As you answer prompts, your summary will take shape here.
                </p>
              ) : (
                <dl className="space-y-3">
                  {state.learned_summary.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3"
                    >
                      <dt className="text-xs font-medium text-[var(--text-muted)]">{item.label}</dt>
                      <dd className="text-sm text-[var(--text-primary)] mt-0.5">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
