from __future__ import annotations
from typing import List, Dict, Optional, Tuple, Literal
from pydantic import BaseModel, Field
from .mbti import MBTIResult


SignalSource = Literal["structured_form", "ai_reflection", "user_edited"]
CuriosityLevel = Literal["casual", "active_hobby", "deep_dive"]
MatchingMode = Literal[
    "friendship",
    "project_collaborator",
    "study_partner",
    "creative_partner",
    "professional_networking"
]
LocationMode = Literal["in_person", "remote", "hybrid"]


class HardConstraints(BaseModel):
    university: Optional[str] = None
    department: Optional[str] = None
    city: Optional[str] = None
    campus: Optional[str] = None
    mode_preference: LocationMode = "hybrid"
    age: Optional[int] = None
    target_age_range: Optional[Tuple[int, int]] = None
    must_have_in_person: bool = False


class InterestSignal(BaseModel):
    name: str
    category: str = "general"
    curiosity_level: CuriosityLevel = "active_hobby"
    importance: float = Field(default=0.7, ge=0.0, le=1.0)
    source: SignalSource = "structured_form"
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    user_verified: bool = True
    is_active_for_matching: bool = True


class ValueSignal(BaseModel):
    dimension: str
    summary: str
    stance: float = Field(default=0.8, ge=-1.0, le=1.0)  # -1.0 to 1.0 spectrum
    importance: float = Field(default=0.8, ge=0.0, le=1.0)
    source: SignalSource = "structured_form"
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    user_verified: bool = True
    is_active_for_matching: bool = True


class StressResponse(BaseModel):
    primary_mode: Literal[
        "needs_space_first",
        "immediate_dialogue",
        "distraction_action",
        "structured_analysis"
    ]
    description: str
    source: SignalSource = "structured_form"
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    user_verified: bool = True


class SupportPreference(BaseModel):
    primary_style: Literal[
        "patient_sounding_board",
        "active_problem_solving",
        "space_and_silence",
        "grounding_companionship"
    ]
    description: str
    source: SignalSource = "structured_form"
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    user_verified: bool = True


class ConflictStyle(BaseModel):
    disposition: Literal[
        "direct_calm",
        "gentle_async",
        "deliberative_pause",
        "immediate_confrontation"
    ]
    description: str
    source: SignalSource = "structured_form"
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    user_verified: bool = True


class CopingProfile(BaseModel):
    stress_response: StressResponse
    desired_support_from_others: SupportPreference
    conflict_style: ConflictStyle


class CommunicationProfile(BaseModel):
    cadence: Literal["daily_casual", "periodic_deep", "event_driven"] = "periodic_deep"
    channels: List[Literal["async_text", "voice_call", "in_person"]] = Field(
        default_factory=lambda: ["async_text"]
    )
    directness: Literal["high_thoughtful", "high_blunt", "diplomatic_indirect"] = "high_thoughtful"
    social_battery: Literal["introverted_social", "high_extrovert", "ambivert_flexible"] = "introverted_social"


class GoalSignal(BaseModel):
    title: str
    category: Literal[
        "technical_project",
        "creative",
        "career",
        "academic",
        "personal_growth"
    ] = "personal_growth"
    timeframe: Literal["short_term", "long_term"] = "short_term"
    skills_offered: List[str] = Field(default_factory=list)
    complementary_skills_needed: List[str] = Field(default_factory=list)
    importance: float = Field(default=0.8, ge=0.0, le=1.0)
    source: SignalSource = "structured_form"
    user_verified: bool = True
    is_active_for_matching: bool = True


class AvailabilityProfile(BaseModel):
    weekly_hours_capacity: int = Field(default=5, ge=0)
    preferred_windows: List[str] = Field(
        default_factory=lambda: ["weekday_evenings", "weekend_afternoons"]
    )
    timezone: str = "UTC"


class LifeLessonSignal(BaseModel):
    lesson: str
    theme: str
    share_with_matches: bool = True
    source: SignalSource = "ai_reflection"
    confidence: float = Field(default=0.85, ge=0.0, le=1.0)
    user_verified: bool = True


class UnifiedProfile(BaseModel):
    """
    Unified HORIZON user profile.
    All personal reflection fields, coping mechanisms, philosophies, life lessons,
    MBTI results, and schedules are strictly OPTIONAL to protect privacy and support
    progressive disclosure.
    """
    profile_id: str
    name: str
    bio_headline: Optional[str] = None
    active_matching_modes: List[MatchingMode] = Field(default_factory=lambda: ["friendship"])
    hard_constraints: HardConstraints = Field(default_factory=HardConstraints)

    # Optional profile layers
    interests: List[InterestSignal] = Field(default_factory=list)
    values_and_philosophy: List[ValueSignal] = Field(default_factory=list)
    coping_and_regulation: Optional[CopingProfile] = None
    communication: Optional[CommunicationProfile] = None
    goals: List[GoalSignal] = Field(default_factory=list)
    availability: Optional[AvailabilityProfile] = None
    mbti: Optional[MBTIResult] = None
    life_lessons: List[LifeLessonSignal] = Field(default_factory=list)
