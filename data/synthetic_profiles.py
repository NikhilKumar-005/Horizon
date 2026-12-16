from typing import List, Dict, Optional
from compatibility.models import (
    UnifiedProfile,
    InterestSignal,
    ValueSignal,
    GoalSignal,
    CopingProfile,
    StressResponse,
    SupportPreference,
    ConflictStyle,
    CommunicationProfile,
    AvailabilityProfile,
    LifeLessonSignal,
    HardConstraints,
)
from compatibility.mbti import MBTIEngine, MBTIResult, HORIZON_MBTI_QUESTIONS


def make_mbti(type_str: str) -> MBTIResult:
    """Helper to synthesize verified MBTI result for a given 4-letter type."""
    type_str = type_str.upper()
    answers = {}
    for q in HORIZON_MBTI_QUESTIONS:
        if q.dimension == "EI":
            answers[q.id] = 1 if type_str[0] == "E" else 5
        elif q.dimension == "SN":
            answers[q.id] = 1 if type_str[1] == "S" else 5
        elif q.dimension == "TF":
            answers[q.id] = 1 if type_str[2] == "T" else 5
        elif q.dimension == "JP":
            answers[q.id] = 1 if type_str[3] == "J" else 5
    return MBTIEngine.score_assessment(answers)


def get_synthetic_profiles() -> Dict[str, UnifiedProfile]:
    profiles = {}

    # 1. ALEX CHEN (Anchor User): Thoughtful ML researcher & indie builder
    profiles["alex"] = UnifiedProfile(
        profile_id="usr_alex",
        name="Alex Chen",
        bio_headline="CS student exploring neural models & philosophy of mind",
        active_matching_modes=["friendship", "project_collaborator", "study_partner"],
        hard_constraints=HardConstraints(
            university="Horizon University",
            department="Computer Science",
            city="Horizon City",
            campus="North Campus",
            mode_preference="hybrid",
            age=21,
            target_age_range=(19, 25),
        ),
        interests=[
            InterestSignal(name="Machine Learning", category="technology", curiosity_level="deep_dive", importance=0.9),
            InterestSignal(name="Competitive Gaming", category="gaming", curiosity_level="active_hobby", importance=0.6),
            InterestSignal(name="Cyberpunk Fiction", category="literature", curiosity_level="active_hobby", importance=0.5),
        ],
        values_and_philosophy=[
            ValueSignal(
                dimension="intellectual_humility",
                summary="Believes real learning requires admitting when you are wrong.",
                stance=0.85,
                importance=0.9,
            ),
            ValueSignal(
                dimension="craftsmanship",
                summary="Cares deeply about building things with care rather than rushing.",
                stance=0.80,
                importance=0.8,
            ),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(
                primary_mode="needs_space_first",
                description="Needs quiet solitude to organize thoughts before talking.",
            ),
            desired_support_from_others=SupportPreference(
                primary_style="patient_sounding_board",
                description="Appreciates someone who listens calmly without rushing to fix everything.",
            ),
            conflict_style=ConflictStyle(
                disposition="direct_calm",
                description="Addresses disagreements directly and without drama once emotions settle.",
            ),
        ),
        communication=CommunicationProfile(
            cadence="periodic_deep",
            channels=["async_text", "in_person"],
            directness="high_thoughtful",
            social_battery="introverted_social",
        ),
        goals=[
            GoalSignal(
                title="Build an open-source generative music tool",
                category="technical_project",
                timeframe="short_term",
                skills_offered=["machine_learning", "python_backend"],
                complementary_skills_needed=["ui_ux", "audio_engineering"],
                importance=0.9,
            )
        ],
        availability=AvailabilityProfile(
            weekly_hours_capacity=8,
            preferred_windows=["weekday_evenings", "weekend_afternoons"],
        ),
        mbti=make_mbti("INTJ"),
        life_lessons=[
            LifeLessonSignal(
                lesson="Premature certainty is the enemy of genuine insight.",
                theme="epistemic_humility",
                share_with_matches=True,
            )
        ],
    )

    # 2. BLAKE VANCE: The Superficial Trap (Identical hobbies with Alex, clashing values, ESTP)
    profiles["blake"] = UnifiedProfile(
        profile_id="usr_blake",
        name="Blake Vance",
        bio_headline="Competitive gamer and ML fast-scaler",
        active_matching_modes=["friendship", "project_collaborator"],
        hard_constraints=HardConstraints(university="Horizon University", department="Computer Science", city="Horizon City", campus="North Campus", age=22),
        interests=[
            InterestSignal(name="Machine Learning", category="technology", curiosity_level="deep_dive", importance=0.9),
            InterestSignal(name="Competitive Gaming", category="gaming", curiosity_level="deep_dive", importance=0.9),
            InterestSignal(name="Cyberpunk Fiction", category="literature", curiosity_level="active_hobby", importance=0.5),
        ],
        values_and_philosophy=[
            ValueSignal(
                dimension="intellectual_humility",
                summary="Believes showing doubt is weakness; debate to win at all costs.",
                stance=-0.80,
                importance=0.9,
            ),
            ValueSignal(
                dimension="craftsmanship",
                summary="Speed and vanity metrics over code quality.",
                stance=-0.60,
                importance=0.7,
            ),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="immediate_dialogue", description="Immediately vents and demands validation."),
            desired_support_from_others=SupportPreference(primary_style="active_problem_solving", description="Demands rapid action."),
            conflict_style=ConflictStyle(disposition="immediate_confrontation", description="Argues aggressively right away."),
        ),
        communication=CommunicationProfile(cadence="daily_casual", channels=["async_text", "voice_call"], directness="high_blunt", social_battery="high_extrovert"),
        goals=[
            GoalSignal(
                title="Launch a viral crypto-gaming bot",
                category="career",
                skills_offered=["machine_learning", "growth_hacking"],
                complementary_skills_needed=["social_media"],
                importance=0.8,
            )
        ],
        availability=AvailabilityProfile(weekly_hours_capacity=10, preferred_windows=["weekday_evenings"]),
        mbti=make_mbti("ESTP"),
    )

    # 3. CHARLIE MOREAU: The Hidden Gem (Disjoint hobbies, deep alignment, INFJ)
    profiles["charlie"] = UnifiedProfile(
        profile_id="usr_charlie",
        name="Charlie Moreau",
        bio_headline="Cellist & acoustic design student studying sound aesthetics",
        active_matching_modes=["friendship", "project_collaborator", "creative_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Acoustic Design", city="Horizon City", campus="Arts & Sound Quad", age=21),
        interests=[
            InterestSignal(name="Classical Cello", category="arts", curiosity_level="deep_dive", importance=0.9),
            InterestSignal(name="Acoustic Physics", category="science", curiosity_level="deep_dive", importance=0.8),
            InterestSignal(name="Antique Horology", category="craft", curiosity_level="active_hobby", importance=0.5),
        ],
        values_and_philosophy=[
            ValueSignal(
                dimension="intellectual_humility",
                summary="Appreciates nuance, patience, and iterative learning.",
                stance=0.80,
                importance=0.85,
            ),
            ValueSignal(
                dimension="craftsmanship",
                summary="Dedicating hours to perfecting sound texture and aesthetic balance.",
                stance=0.90,
                importance=0.9,
            ),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="needs_space_first", description="Takes time to step back before engaging."),
            desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="Values calm, thoughtful listeners."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Listens first, discusses openly with mutual respect."),
        ),
        communication=CommunicationProfile(cadence="periodic_deep", channels=["async_text", "in_person"], directness="high_thoughtful", social_battery="introverted_social"),
        goals=[
            GoalSignal(
                title="Create an interactive spatial audio acoustic engine",
                category="technical_project",
                skills_offered=["audio_engineering", "ui_ux"],
                complementary_skills_needed=["machine_learning", "python_backend"],
                importance=0.95,
            )
        ],
        availability=AvailabilityProfile(weekly_hours_capacity=8, preferred_windows=["weekday_evenings", "weekend_afternoons"]),
        mbti=make_mbti("INFJ"),
        life_lessons=[
            LifeLessonSignal(
                lesson="Rushing a piece of music or a relationship destroys the resonance.",
                theme="patience_and_depth",
                share_with_matches=True,
            )
        ],
    )

    # 4. DAN K.: Backend Systems Developer (ISTJ)
    profiles["dan"] = UnifiedProfile(
        profile_id="usr_dan",
        name="Dan K.",
        bio_headline="Distributed systems & database enthusiast",
        active_matching_modes=["project_collaborator", "friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Computer Science", city="Horizon City", campus="North Campus", age=22),
        interests=[
            InterestSignal(name="Distributed Systems", category="technology", curiosity_level="deep_dive", importance=0.9),
            InterestSignal(name="Bouldering", category="sports", curiosity_level="active_hobby", importance=0.7),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="craftsmanship", summary="Clean architecture and solid reliability.", stance=0.85, importance=0.8),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="structured_analysis", description="Breaks issues into component parts."),
            desired_support_from_others=SupportPreference(primary_style="active_problem_solving", description="Appreciates constructive teamwork."),
            conflict_style=ConflictStyle(disposition="deliberative_pause", description="Pauses to review data before resuming discussion."),
        ),
        communication=CommunicationProfile(cadence="daily_casual", channels=["async_text", "in_person"]),
        goals=[
            GoalSignal(
                title="Build a high-performance local database engine",
                category="technical_project",
                skills_offered=["rust_backend", "databases"],
                complementary_skills_needed=["ui_ux", "frontend_react"],
                importance=0.85,
            )
        ],
        availability=AvailabilityProfile(weekly_hours_capacity=10, preferred_windows=["weekend_afternoons"]),
        mbti=make_mbti("ISTJ"),
    )

    # 5. ELENA ROSTOVA: Product Designer (ENFP)
    profiles["elena"] = UnifiedProfile(
        profile_id="usr_elena",
        name="Elena Rostova",
        bio_headline="Product designer crafting fluid human interfaces",
        active_matching_modes=["project_collaborator", "creative_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Design", city="Horizon City", campus="Design Annex", age=23),
        interests=[
            InterestSignal(name="Design Systems", category="design", curiosity_level="deep_dive", importance=0.9),
            InterestSignal(name="Bouldering", category="sports", curiosity_level="active_hobby", importance=0.7),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="craftsmanship", summary="Obsessed with user clarity and thoughtful details.", stance=0.90, importance=0.9),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="structured_analysis", description="Maps visual flow diagrams."),
            desired_support_from_others=SupportPreference(primary_style="active_problem_solving", description="Works with clear communicators."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Speaks transparently and pragmatically."),
        ),
        communication=CommunicationProfile(cadence="daily_casual", channels=["async_text", "in_person"]),
        goals=[
            GoalSignal(
                title="Design interactive data visualization workspace",
                category="technical_project",
                skills_offered=["ui_ux", "frontend_react"],
                complementary_skills_needed=["rust_backend", "databases"],
                importance=0.9,
            )
        ],
        availability=AvailabilityProfile(weekly_hours_capacity=10, preferred_windows=["weekend_afternoons"]),
        mbti=make_mbti("ENFP"),
    )

    # 6. FIONA MINIMAL: Sparse profile with high unknowns
    profiles["fiona"] = UnifiedProfile(
        profile_id="usr_fiona",
        name="Fiona Minimal",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Data Science", city="Horizon City"),
        interests=[
            InterestSignal(name="Machine Learning", category="technology", curiosity_level="casual", importance=0.5, confidence=0.5),
        ],
        # Values, coping, communication, goals, MBTI omitted
    )

    # 7. GEORGE STERLING: Location constraint mismatch (Away City vs Horizon City)
    profiles["george"] = UnifiedProfile(
        profile_id="usr_george",
        name="George Sterling",
        bio_headline="Philosopher of cognitive systems",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(
            university="Horizon University",
            department="Philosophy",
            city="Away City",
            must_have_in_person=True,
            age=22,
        ),
        interests=[InterestSignal(name="Machine Learning", category="technology")],
        values_and_philosophy=[ValueSignal(dimension="intellectual_humility", summary="Committed to rigorous questioning.", stance=0.85)],
    )

    # 8. MAYA LIN: Aligned philosophy and INTJ, different hobbies (Urban ecology & ceramics)
    profiles["maya"] = UnifiedProfile(
        profile_id="usr_maya",
        name="Maya Lin",
        bio_headline="Urban ecology student & ceramicist",
        active_matching_modes=["friendship", "creative_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Urban Ecology", city="Horizon City", campus="South Campus", age=22),
        interests=[
            InterestSignal(name="Urban Ecology", category="science", curiosity_level="deep_dive", importance=0.85),
            InterestSignal(name="Ceramic Pottery", category="craft", curiosity_level="active_hobby", importance=0.75),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Constant questioning of human assumptions about nature.", stance=0.85, importance=0.9),
            ValueSignal(dimension="craftsmanship", summary="Form and patience in clay modeling.", stance=0.85, importance=0.85),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="needs_space_first", description="Takes solitary studio time."),
            desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="Calm presence."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Speaks gently and clearly."),
        ),
        communication=CommunicationProfile(cadence="periodic_deep", channels=["async_text", "in_person"]),
        availability=AvailabilityProfile(weekly_hours_capacity=6, preferred_windows=["weekend_afternoons"]),
        mbti=make_mbti("INTJ"),
    )

    # 9. SAM TAYLOR: Conflicting communication style (high_blunt vs diplomatic_indirect)
    profiles["sam"] = UnifiedProfile(
        profile_id="usr_sam",
        name="Sam Taylor",
        bio_headline="Robotics engineering student",
        active_matching_modes=["project_collaborator"],
        hard_constraints=HardConstraints(university="Horizon University", department="Robotics", city="Horizon City", age=20),
        interests=[InterestSignal(name="Competitive Gaming", category="gaming")],
        communication=CommunicationProfile(cadence="daily_casual", directness="high_blunt"),
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="immediate_dialogue", description="Immediate pushback."),
            desired_support_from_others=SupportPreference(primary_style="active_problem_solving", description="Fast fixes."),
            conflict_style=ConflictStyle(disposition="immediate_confrontation", description="Calls out errors without filter."),
        ),
    )

    # 10. JORDAN LEE: Different coping rhythm, but shared values (ENTJ)
    profiles["jordan"] = UnifiedProfile(
        profile_id="usr_jordan",
        name="Jordan Lee",
        bio_headline="Student founder & hackathon organizer",
        active_matching_modes=["project_collaborator"],
        hard_constraints=HardConstraints(university="Horizon University", department="Computer Science", city="Horizon City", age=21),
        interests=[InterestSignal(name="Machine Learning", category="technology")],
        values_and_philosophy=[ValueSignal(dimension="craftsmanship", summary="High standards.", stance=0.75)],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="structured_analysis", description="Organizes action boards."),
            desired_support_from_others=SupportPreference(primary_style="active_problem_solving", description="Speedy execution."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Objective debrief."),
        ),
        mbti=make_mbti("ENTJ"),
    )

    # 11. PRIYA PATEL: Incomplete MBTI (answered only 2 dimensions)
    priya_answers = {
        "ei_1": 5, "ei_2": 5, "ei_3": 5, "ei_4": 5,
        "sn_1": 5, "sn_2": 5, "sn_3": 5, "sn_4": 5,
    }
    profiles["priya"] = UnifiedProfile(
        profile_id="usr_priya",
        name="Priya Patel",
        bio_headline="Cognitive neuroscience researcher",
        active_matching_modes=["friendship", "study_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Cognitive Neuroscience", city="Horizon City", age=22),
        interests=[
            InterestSignal(name="Machine Learning", category="technology"),
            InterestSignal(name="Cognitive Science", category="science"),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Curiosity about neural limits.", stance=0.9),
        ],
        mbti=MBTIEngine.score_assessment(priya_answers),  # Incomplete: "IN??"
    )

    # 12. LIAM O'CONNOR: Completely missing MBTI (rich values and interests)
    profiles["liam"] = UnifiedProfile(
        profile_id="usr_liam",
        name="Liam O'Connor",
        bio_headline="Literature and philosophy double major",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Literature & Philosophy", city="Horizon City", age=21),
        interests=[
            InterestSignal(name="Cyberpunk Fiction", category="literature", curiosity_level="deep_dive"),
            InterestSignal(name="Philosophy of Mind", category="humanities", curiosity_level="deep_dive"),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Socratic questioning.", stance=0.9),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="needs_space_first", description="Reading walks."),
            desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="Quiet discussion."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Philosophical debate."),
        ),
        communication=CommunicationProfile(cadence="periodic_deep"),
        mbti=None,  # No MBTI taken!
    )

    # 13. ZOE ADAMS: Identical twin archetype of Alex (clone test)
    profiles["zoe"] = UnifiedProfile(
        profile_id="usr_zoe",
        name="Zoe Adams",
        bio_headline="CS & AI researcher",
        active_matching_modes=["friendship", "project_collaborator"],
        hard_constraints=HardConstraints(university="Horizon University", department="Computer Science", city="Horizon City", campus="North Campus", age=21),
        interests=[
            InterestSignal(name="Machine Learning", category="technology", curiosity_level="deep_dive"),
            InterestSignal(name="Competitive Gaming", category="gaming", curiosity_level="active_hobby"),
            InterestSignal(name="Cyberpunk Fiction", category="literature", curiosity_level="active_hobby"),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Admitting when wrong.", stance=0.85),
            ValueSignal(dimension="craftsmanship", summary="Thoughtful engineering.", stance=0.80),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="needs_space_first", description="Takes solitary walks."),
            desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="Calm listening."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Direct and drama-free."),
        ),
        communication=CommunicationProfile(cadence="periodic_deep", channels=["async_text", "in_person"]),
        availability=AvailabilityProfile(weekly_hours_capacity=8, preferred_windows=["weekday_evenings", "weekend_afternoons"]),
        mbti=make_mbti("INTJ"),
    )

    # 14. NOAH GREEN: Contradictory / Low confidence signals
    profiles["noah"] = UnifiedProfile(
        profile_id="usr_noah",
        name="Noah Green",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Computer Science", city="Horizon City"),
        interests=[
            InterestSignal(name="Machine Learning", category="technology", confidence=0.3, user_verified=False),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Inferred stance", stance=0.2, confidence=0.3, user_verified=False),
        ],
    )

    # 15. CHLOE KIM: Missing optional location info (remote allowed)
    profiles["chloe"] = UnifiedProfile(
        profile_id="usr_chloe",
        name="Chloe Kim",
        bio_headline="Open-source tooling builder",
        active_matching_modes=["project_collaborator"],
        hard_constraints=HardConstraints(university="Horizon University", department="Computer Science", mode_preference="remote", must_have_in_person=False),
        interests=[InterestSignal(name="Machine Learning", category="technology", curiosity_level="deep_dive")],
        goals=[
            GoalSignal(
                title="Develop open-source audio ML tools",
                category="technical_project",
                skills_offered=["ui_ux"],
                complementary_skills_needed=["machine_learning"],
            )
        ],
        mbti=make_mbti("INTP"),
    )

    # 16. MARCUS WRIGHT: Study partner archetype (Math & Algorithms)
    profiles["marcus"] = UnifiedProfile(
        profile_id="usr_marcus",
        name="Marcus Wright",
        bio_headline="Applied math student studying optimization",
        active_matching_modes=["study_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Applied Mathematics", city="Horizon City", campus="North Campus", age=20),
        interests=[
            InterestSignal(name="Machine Learning", category="technology"),
            InterestSignal(name="Linear Algebra", category="mathematics"),
        ],
        communication=CommunicationProfile(cadence="periodic_deep", channels=["in_person"]),
        availability=AvailabilityProfile(weekly_hours_capacity=6, preferred_windows=["weekday_evenings"]),
        mbti=make_mbti("INTJ"),
    )

    # 17. SOFIA ROSSI: Creative partner (Acoustic design & interactive art)
    profiles["sofia"] = UnifiedProfile(
        profile_id="usr_sofia",
        name="Sofia Rossi",
        bio_headline="Sound artist and generative music composer",
        active_matching_modes=["creative_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Sound Art", city="Horizon City", age=22),
        interests=[
            InterestSignal(name="Acoustic Physics", category="arts"),
            InterestSignal(name="Generative Art", category="arts"),
        ],
        goals=[
            GoalSignal(
                title="Build generative soundscape",
                category="creative",
                skills_offered=["audio_engineering"],
                complementary_skills_needed=["python_backend"],
            )
        ],
        mbti=make_mbti("INFP"),
    )

    # 18. ETHAN HUNT: Professional networking archetype
    profiles["ethan"] = UnifiedProfile(
        profile_id="usr_ethan",
        name="Ethan Hunt",
        bio_headline="Tech fellow and AI ethics researcher",
        active_matching_modes=["professional_networking"],
        hard_constraints=HardConstraints(university="Horizon University", department="AI Ethics", city="Horizon City", age=24),
        interests=[InterestSignal(name="Machine Learning", category="technology")],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Long-term research ethics.", stance=0.8),
        ],
        goals=[
            GoalSignal(title="Research mentorship", category="career", skills_offered=["research_guidance"]),
        ],
        mbti=make_mbti("INTJ"),
    )

    # 19. AVA MARTINEZ: Age constraint violation (Age 32 vs target range 19-25)
    profiles["ava"] = UnifiedProfile(
        profile_id="usr_ava",
        name="Ava Martinez",
        bio_headline="Senior researcher",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Data Science", city="Horizon City", age=32),
        interests=[InterestSignal(name="Machine Learning", category="technology")],
    )

    # 20. LUCAS SILVA: Balanced ambivert, flexible schedule (ENFJ)
    profiles["lucas"] = UnifiedProfile(
        profile_id="usr_lucas",
        name="Lucas Silva",
        bio_headline="Community organizer & psychology student",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Psychology", city="Horizon City", age=21),
        interests=[InterestSignal(name="Competitive Gaming", category="gaming")],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="structured_analysis", description="Plans with empathy."),
            desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="Warm listening."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Mediator."),
        ),
        communication=CommunicationProfile(cadence="periodic_deep", social_battery="ambivert_flexible"),
        mbti=make_mbti("ENFJ"),
    )

    # 21. HARPER DAVIS: High interest overlap, neutral values (ISTP)
    profiles["harper"] = UnifiedProfile(
        profile_id="usr_harper",
        name="Harper Davis",
        bio_headline="Game dev & modder",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Interactive Media", city="Horizon City", age=22),
        interests=[
            InterestSignal(name="Machine Learning", category="technology"),
            InterestSignal(name="Competitive Gaming", category="gaming"),
        ],
        mbti=make_mbti("ISTP"),
    )

    # 22. OLIVER BROWN: Complementary ENFP energy to Alex's INTJ
    profiles["oliver"] = UnifiedProfile(
        profile_id="usr_oliver",
        name="Oliver Brown",
        bio_headline="Curious explorer of speculative systems",
        active_matching_modes=["friendship", "project_collaborator"],
        hard_constraints=HardConstraints(university="Horizon University", department="Philosophy & Systems", city="Horizon City", campus="North Campus", age=21),
        interests=[
            InterestSignal(name="Cyberpunk Fiction", category="literature", curiosity_level="deep_dive"),
            InterestSignal(name="Philosophy of Mind", category="humanities", curiosity_level="deep_dive"),
        ],
        values_and_philosophy=[
            ValueSignal(dimension="intellectual_humility", summary="Constantly challenging orthodoxy.", stance=0.85),
            ValueSignal(dimension="craftsmanship", summary="Thoughtful design.", stance=0.80),
        ],
        coping_and_regulation=CopingProfile(
            stress_response=StressResponse(primary_mode="structured_analysis", description="Bounces ideas outward."),
            desired_support_from_others=SupportPreference(primary_style="patient_sounding_board", description="Enjoys deep listeners."),
            conflict_style=ConflictStyle(disposition="direct_calm", description="Thoughtful discussions."),
        ),
        communication=CommunicationProfile(cadence="periodic_deep", channels=["async_text", "in_person"]),
        availability=AvailabilityProfile(weekly_hours_capacity=8, preferred_windows=["weekday_evenings", "weekend_afternoons"]),
        mbti=make_mbti("ENFP"),
    )

    # 23. EMMA WILSON: Complete profile, moderate fit (ISFJ)
    profiles["emma"] = UnifiedProfile(
        profile_id="usr_emma",
        name="Emma Wilson",
        bio_headline="Biology & healthcare student",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Biology", city="Horizon City", age=21),
        interests=[InterestSignal(name="Bouldering", category="sports")],
        mbti=make_mbti("ISFJ"),
    )

    # 24. BENJAMIN CLARK: Extreme sparse (only availability provided)
    profiles["benjamin"] = UnifiedProfile(
        profile_id="usr_benjamin",
        name="Benjamin Clark",
        active_matching_modes=["friendship"],
        hard_constraints=HardConstraints(university="Horizon University", department="Undecided", city="Horizon City"),
        availability=AvailabilityProfile(weekly_hours_capacity=5),
    )

    # 25. MIA ROBINSON: Same city, different campus (North Campus vs West Campus)
    profiles["mia"] = UnifiedProfile(
        profile_id="usr_mia",
        name="Mia Robinson",
        bio_headline="Cognitive science student",
        active_matching_modes=["friendship", "study_partner"],
        hard_constraints=HardConstraints(university="Horizon University", department="Cognitive Science", city="Horizon City", campus="West Campus", must_have_in_person=True, age=21),
        interests=[InterestSignal(name="Machine Learning", category="technology")],
        mbti=make_mbti("INTJ"),
    )

    return profiles
