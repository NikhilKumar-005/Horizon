from __future__ import annotations
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

from compatibility.models import MatchingMode


class RequestCodePayload(BaseModel):
    university_email: str
    display_name: Optional[str] = None


class VerifyCodePayload(BaseModel):
    university_email: str
    code: str
    display_name: Optional[str] = None


class DemoLoginPayload(BaseModel):
    user_id: str


class UserSummary(BaseModel):
    id: str
    university_email: str
    display_name: str
    university: str
    campus: Optional[str] = None
    department: Optional[str] = None


class DiscoveryQuotaStatus(BaseModel):
    runs_used: int
    runs_remaining: int
    max_runs: int
    is_locked: bool
    unlock_at: Optional[str] = None


class MeResponse(BaseModel):
    user: UserSummary
    onboarding_complete: bool
    completion_message: str
    active_matching_modes: List[MatchingMode]
    discovery_status: DiscoveryQuotaStatus


class OnboardingAnswerPayload(BaseModel):
    question_id: str
    answer: Dict[str, Any] = Field(default_factory=dict)
    skip: bool = False


class LearnedItem(BaseModel):
    label: str
    value: str


class CompletionSummary(BaseModel):
    required_complete: bool
    stage: str
    message: str


class OnboardingStateResponse(BaseModel):
    done: bool
    question: Optional[Dict[str, Any]] = None
    learned_summary: List[LearnedItem]
    completion: CompletionSummary


class SectionPrivacyConfig(BaseModel):
    use_for_matching: bool = True
    show_on_match_cards: bool = True


class QualitativeMBTISummary(BaseModel):
    type_code: str
    is_complete: bool
    answered_count: int
    total_questions: int
    instrument_disclaimer: str


class ProfileResponse(BaseModel):
    user: UserSummary
    bio_headline: Optional[str] = None
    active_matching_modes: List[MatchingMode]
    mode_preference: Literal["in_person", "remote", "hybrid"] = "hybrid"
    interests: List[Dict[str, Any]]
    values_and_philosophy: List[Dict[str, Any]]
    coping_and_regulation: Optional[Dict[str, Any]] = None
    communication: Optional[Dict[str, Any]] = None
    goals: List[Dict[str, Any]]
    availability: Optional[Dict[str, Any]] = None
    life_lessons: List[Dict[str, Any]]
    mbti: Optional[QualitativeMBTISummary] = None
    privacy_settings: Dict[str, SectionPrivacyConfig]
    completion: CompletionSummary


class ProfilePatchPayload(BaseModel):
    display_name: Optional[str] = None
    campus: Optional[str] = None
    department: Optional[str] = None
    mode_preference: Optional[Literal["in_person", "remote", "hybrid"]] = None
    bio_headline: Optional[str] = None
    active_matching_modes: Optional[List[MatchingMode]] = None
    interests: Optional[List[Dict[str, Any]]] = None
    values_and_philosophy: Optional[List[Dict[str, Any]]] = None
    coping_and_regulation: Optional[Dict[str, Any]] = None
    communication: Optional[Dict[str, Any]] = None
    goals: Optional[List[Dict[str, Any]]] = None
    availability: Optional[Dict[str, Any]] = None
    life_lessons: Optional[List[Dict[str, Any]]] = None
    privacy_settings: Optional[Dict[str, SectionPrivacyConfig]] = None


class DiscoverRequestPayload(BaseModel):
    mode: MatchingMode
    confirm: bool = True


class UserFacingMatchCard(BaseModel):
    matched_user_id: str
    display_name: str
    campus: Optional[str] = None
    department: Optional[str] = None
    recommendation_status: Literal["recommended", "preliminary_match"]
    how_much_we_know: str
    is_saved: bool = False
    card: Dict[str, Any]


class DiscoveryRunResponse(BaseModel):
    run_id: Optional[str] = None
    mode: Optional[MatchingMode] = None
    created_at: Optional[str] = None
    matches: List[UserFacingMatchCard]
    empty_reason: Optional[str] = None
    discovery_status: DiscoveryQuotaStatus


class SaveMatchPayload(BaseModel):
    matched_user_id: str
    mode: MatchingMode
    discovery_run_id: Optional[str] = None


class SavedMatchItem(BaseModel):
    matched_user_id: str
    display_name: str
    campus: Optional[str] = None
    department: Optional[str] = None
    mode: MatchingMode
    saved_at: str
    how_much_we_know: str
    card: Dict[str, Any]
