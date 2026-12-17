"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { api, ApiError, type OnboardingQuestion } from "@/lib/api";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { BrandLoadingScreen } from "@/components/ui/skeleton";

const MBTI_SCALE_LABELS = [
  "Strongly A",
  "Leaning A",
  "Balanced",
  "Leaning B",
  "Strongly B",
];

const KIND_IMPACT_HINT: Record<string, string> = {
  identity: "Ensures you only see students at your university who match your setting.",
  multi_choice: "Controls which connection modes you appear in.",
  mbti_likert: "Helps explain how your recharge, focus, and decision patterns complement a partner.",
  text: "Shown directly on your card so introductions feel human, never scored mathematically.",
  interests: "Improves shared curiosity overlap without letting hobbies override deeper compatibility.",
  value_slider: "Shapes deeper value alignment; stronger convictions carry proportionally more weight.",
  single_choice: "Identifies whether stress support and conflict rhythms align or balance.",
  communication: "Helps align check-in cadence and shared channels upfront.",
  goal_entry: "Frames what you hope to build or learn alongside a collaborator.",
  skills_synergy: "Matches complementary skills offered and welcomed across project partners.",
  availability: "Checks realistic weekly schedule overlap before suggesting an introduction.",
  life_lesson: "Kept private by default unless you switch sharing on for your cards.",
};

export default function OnboardingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: me, isLoading: meLoading, error: meError } = useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

  const { data: state, isLoading, error, refetch } = useQuery({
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

    if (!skip) {
      if (q.kind === "identity" && !displayName.trim()) {
        setFormError("Please enter how you'd like classmates to address you.");
        return;
      }
      if (q.kind === "multi_choice" && selectedModes.length === 0) {
        setFormError("Select at least one way you'd like to connect.");
        return;
      }
      if (q.kind === "single_choice" && !singleChoice) {
        setFormError("Choose the option that fits best, or select Prefer not to say.");
        return;
      }
    }

    setSubmitting(true);
    let answer: Record<string, unknown> = {};
    if (!skip) {
      switch (q.kind) {
        case "identity":
          answer = {
            display_name: displayName.trim(),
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
    return <BrandLoadingScreen label="Preparing your reflection space" cards={1} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[20px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-6 space-y-3"
      >
        <p className="text-sm font-semibold text-[var(--danger)]">
          Could not load onboarding right now. Please try again.
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const impactNote = q ? KIND_IMPACT_HINT[q.kind] : null;
  const isMbtiInProgress = q?.kind === "mbti_likert";

  return (
    <div className="space-y-5">
      <header className="space-y-1.5 max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          Tell HORIZON who you are
        </h1>
        <p className="text-sm text-[var(--text-secondary)] editorial-prose">
          {state?.completion.message} Pause and resume anytime.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main conversation panel */}
        <div className="lg:col-span-7 min-w-0">
          {state?.done || !q ? (
            <Card>
              <CardContent className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3 text-[var(--status-warm)]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-sm">You&apos;re all caught up</span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Your profile is ready for thoughtful discovery.
                </h2>
                <p className="text-sm text-[var(--text-secondary)] editorial-prose">
                  You can always revisit or refine any section, or adjust privacy switches on your profile page.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/discover"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] interactive-press"
                  >
                    <span>Go to Discover</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/profile"
                    className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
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
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              >
                <Card>
                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="space-y-1.5 border-b border-[var(--border-subtle)] pb-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--accent-ink)]">
                          {q.required ? "Required" : "Optional — skippable"}
                        </span>
                        {q.kind === "mbti_likert" && (
                          <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                            Prompt {String(q.step_index)} of {String(q.total_steps)}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-semibold leading-snug text-[var(--text-primary)]">
                        {q.prompt}
                      </h2>
                      {q.kind !== "mbti_likert" && q.helper && (
                        <p className="text-sm text-[var(--text-secondary)]">{q.helper}</p>
                      )}
                      {impactNote && (
                        <p className="text-xs text-[var(--text-muted)]">{impactNote}</p>
                      )}
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="rounded-[10px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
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
                            onChange={(e) => {
                              setDisplayName(e.target.value);
                              if (formError) setFormError(null);
                            }}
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
                              className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-base text-[var(--text-primary)]"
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
                          <legend className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                            How do you prefer connecting?
                          </legend>
                          <div className="space-y-2">
                            {((q.mode_preferences as { value: string; label: string }[]) ?? []).map((opt) => (
                              <label
                                key={opt.value}
                                className={`flex min-h-[44px] items-center gap-3 rounded-[10px] border px-3.5 py-2.5 cursor-pointer transition-[background-color,border-color] duration-150 ${
                                  modePref === opt.value
                                    ? "border-[var(--accent-ink)] bg-[var(--accent-soft)]"
                                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:bg-[var(--bg-subtle)]"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="mode_preference"
                                  value={opt.value}
                                  checked={modePref === opt.value}
                                  onChange={() => setModePref(opt.value)}
                                  className="h-4 w-4 shrink-0"
                                />
                                <span className="text-sm font-medium text-[var(--text-primary)]">{opt.label}</span>
                              </label>
                            ))}
                          </div>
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
                              className={`flex min-h-[48px] items-start gap-3 rounded-[12px] border p-3.5 cursor-pointer transition-[background-color,border-color] duration-150 ${
                                checked
                                  ? "border-[var(--accent-ink)] bg-[var(--accent-soft)]"
                                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:bg-[var(--bg-subtle)]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="mt-1 h-4 w-4 shrink-0"
                                checked={checked}
                                onChange={() => toggleItem(selectedModes, opt.value, setSelectedModes)}
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[var(--text-primary)]">{opt.label}</div>
                                <div className="text-xs text-[var(--text-secondary)] mt-0.5">{opt.description}</div>
                              </div>
                            </label>
                          );
                        })}
                      </fieldset>
                    )}

                    {/* 3. MBTI Likert 5-point (sized cleanly to fit above fold) */}
                    {q.kind === "mbti_likert" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3">
                            <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">
                              Option A (1)
                            </div>
                            <p className="text-[var(--text-primary)]">{String(q.option_a)}</p>
                          </div>
                          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3">
                            <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">
                              Option B (5)
                            </div>
                            <p className="text-[var(--text-primary)]">{String(q.option_b)}</p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs text-[var(--text-muted)]">
                            <span>1 · Strongly A</span>
                            <span className="font-semibold text-[var(--accent-ink)] tabular-nums">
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
                          <div className="grid grid-cols-5 gap-2">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setMbtiValue(n)}
                                className={`min-h-[42px] rounded-[10px] py-2 text-sm font-semibold border tabular-nums interactive-press cursor-pointer ${
                                  mbtiValue === n
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]"
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-[var(--text-muted)] flex gap-2 items-start rounded-[10px] bg-[var(--bg-subtle)]/55 px-3 py-2.5">
                          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--accent-ink)]" aria-hidden="true" />
                          <span>
                            HORIZON-developed assessment for conversational discovery; not an official Myers-Briggs Type Indicator instrument.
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
                                aria-pressed={active}
                                onClick={() => {
                                  if (active) {
                                    setSelectedInterests((prev) => prev.filter((i) => i.name !== tag));
                                  } else {
                                    setSelectedInterests((prev) => [...prev, { name: tag, curiosity_level: interestDepth }]);
                                  }
                                }}
                                className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-medium border interactive-press cursor-pointer ${
                                  active
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)] font-semibold"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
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
                            className="min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-base text-[var(--text-primary)]"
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
                        <div className="flex justify-between gap-4 text-xs font-medium text-[var(--text-secondary)]">
                          <span>{String(q.left_label)}</span>
                          <span className="text-right">{String(q.right_label)}</span>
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
                            className={`flex min-h-[48px] items-start gap-3 rounded-[12px] border p-3.5 cursor-pointer transition-[background-color,border-color] duration-150 ${
                              singleChoice === opt.value
                                ? "border-[var(--accent-ink)] bg-[var(--accent-soft)]"
                                : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:bg-[var(--bg-subtle)]"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`choice_${q.id}`}
                              className="mt-1 h-4 w-4 shrink-0"
                              checked={singleChoice === opt.value}
                              onChange={() => {
                                setSingleChoice(opt.value);
                                if (formError) setFormError(null);
                              }}
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[var(--text-primary)]">{opt.label}</div>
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
                            className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
                          >
                            {((q.cadences as { value: string; label: string }[]) ?? []).map((c) => (
                              <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                          </select>
                        </div>
                        <fieldset className="space-y-2">
                          <legend className="text-sm font-semibold mb-1 text-[var(--text-primary)]">
                            Channels you enjoy
                          </legend>
                          <div className="flex flex-wrap gap-2">
                            {((q.channels as { value: string; label: string }[]) ?? []).map((ch) => {
                              const active = channels.includes(ch.value);
                              return (
                                <button
                                  key={ch.value}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleItem(channels, ch.value, setChannels)}
                                  className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-medium border interactive-press cursor-pointer ${
                                    active
                                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)] font-semibold"
                                      : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                                  }`}
                                >
                                  {ch.label}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>
                        <div>
                          <Label htmlFor="onb-directness">Directness</Label>
                          <select
                            id="onb-directness"
                            value={directness}
                            onChange={(e) => setDirectness(e.target.value)}
                            className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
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
                            className="w-full min-h-[46px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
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
                            {((q.skill_suggestions as string[]) ?? []).map((s) => {
                              const active = skillsOffered.includes(s);
                              return (
                                <button
                                  key={s}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleItem(skillsOffered, s, setSkillsOffered)}
                                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium border interactive-press cursor-pointer ${
                                    active
                                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)] font-semibold"
                                      : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                                  }`}
                                >
                                  {s.replaceAll("_", " ")}
                                </button>
                              );
                            })}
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
                            {((q.skill_suggestions as string[]) ?? []).map((s) => {
                              const active = skillsNeeded.includes(s);
                              return (
                                <button
                                  key={s}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleItem(skillsNeeded, s, setSkillsNeeded)}
                                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium border interactive-press cursor-pointer ${
                                    active
                                      ? "bg-[var(--status-warm-soft)] text-[var(--status-warm)] border-[var(--status-warm)]/50 font-semibold"
                                      : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                                  }`}
                                >
                                  {s.replaceAll("_", " ")}
                                </button>
                              );
                            })}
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
                          {((q.windows as { value: string; label: string }[]) ?? []).map((w) => {
                            const active = windows.includes(w.value);
                            return (
                              <button
                                key={w.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => toggleItem(windows, w.value, setWindows)}
                                className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-sm font-medium border interactive-press cursor-pointer ${
                                  active
                                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)] font-semibold"
                                    : "bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                                }`}
                              >
                                {w.label}
                              </button>
                            );
                          })}
                        </div>
                        <div>
                          <Label htmlFor="onb-hours" className="tabular-nums">
                            Approximate hours per week ({weeklyHours}h)
                          </Label>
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
                        <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-4">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[var(--text-primary)]">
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

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
                      <div className="flex flex-wrap gap-2.5">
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
                          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--accent-ink)] hover:underline px-2"
                        >
                          Pause &amp; go to Discover
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Right sidebar: What we've learned about you (flat hairline rows — never nested boxes) */}
        <aside className="lg:col-span-5 min-w-0" aria-label="What we have learned about you">
          <Card className="bg-[var(--bg-subtle)]/35">
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3 border-b border-[var(--border-subtle)] pb-3.5">
                <BrandMark size="sm" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    What we&apos;ve learned about you
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Grounded strictly in what you&apos;ve shared so far.
                  </p>
                </div>
              </div>

              {!state?.learned_summary?.length ? (
                <p className="text-sm text-[var(--text-muted)] py-2">
                  As you answer prompts, your summary will take shape here.
                </p>
              ) : (
                <dl className="divide-y divide-[var(--border-subtle)]">
                  {state.learned_summary.map((item, idx) => {
                    const isReflectionRow =
                      isMbtiInProgress &&
                      item.label.toLowerCase().includes("reflection") &&
                      item.value.toLowerCase().includes("all 16");
                    const displayValue = isReflectionRow
                      ? `In progress (${Math.max(0, Number(q?.step_index ?? 1) - 1)} of ${String(q?.total_steps ?? 16)} answered)`
                      : item.value;

                    return (
                      <div key={idx} className="py-3 first:pt-1 last:pb-1 min-w-0">
                        <dt className="text-xs font-semibold text-[var(--text-muted)]">
                          {item.label}
                        </dt>
                        <dd className="text-sm text-[var(--text-primary)] mt-0.5 break-words [overflow-wrap:anywhere]">
                          {displayValue}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
