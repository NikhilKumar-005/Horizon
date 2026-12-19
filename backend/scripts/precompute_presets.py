from schemas.api import WhatIfModifications

WHATIF_SINGLE_PRESETS: tuple[tuple[str, str, WhatIfModifications], ...] = (
    (
        "cope-space",
        "Take quiet space first",
        WhatIfModifications(
            coping_style=(
                "Processes heavy academic stress alone first through quiet walks and "
                "organizing notes before talking things through."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "cope-talk",
        "Talk stress through aloud",
        WhatIfModifications(
            coping_style=(
                "Talks stress through out loud with trusted people and sketches ideas aloud "
                "to turn pressure into calm motion."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "cope-hands",
        "Reset through hands-on focus",
        WhatIfModifications(
            coping_style=(
                "Processes stress physically by tuning hardware prototypes or cycling a quiet "
                "trail alone before returning calm."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "cope-listen",
        "Journal + one steady listener",
        WhatIfModifications(
            coping_style=(
                "Writes out tangled feelings patiently first, then leans on one calm attentive "
                "listener without rushing solutions."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "comm-async",
        "Async notes & 1-on-1 depth",
        WhatIfModifications(
            communication_style=(
                "Prefers periodic unhurried written notes and focused 1-on-1 conversations over "
                "constant group messaging."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "comm-brainstorm",
        "Expressive brainstorms & debriefs",
        WhatIfModifications(
            communication_style=(
                "Expressive, brainstorm-friendly, likes quick voice memos paired with candid "
                "in-person studio debriefs."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "comm-concise",
        "Concise & structured check-ins",
        WhatIfModifications(
            communication_style=(
                "Concise, grounded, prefers clear agendas and working side by side over "
                "sprawling abstract meetings."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "comm-slow",
        "Unhurried attentive listening",
        WhatIfModifications(
            communication_style=(
                "Thoughtful, attentive listener who favors slow one-on-one conversation with real "
                "room for silence."
            ),
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "goal-ml",
        "Systems / ML rigor & accessibility",
        WhatIfModifications(
            goals=[
                "Publish careful research in mechanistic interpretability and partner on "
                "high-rigor civic accessibility software."
            ],
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "goal-venture",
        "Campus social venture & co-design",
        WhatIfModifications(
            goals=[
                "Launch a tactile campus social venture and co-design inclusive mutual-aid "
                "support tools with real student stories."
            ],
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "goal-hardware",
        "Physical hardware & fabrication builds",
        WhatIfModifications(
            goals=[
                "Co-build a durable physical assistive robotics prototype cleanly ahead of "
                "placement interviews."
            ],
            clear_stress_comm_insights=True,
        ),
    ),
    (
        "goal-writing",
        "Essays, cinema & slow dialogue",
        WhatIfModifications(
            goals=[
                "Write reflective campus essays and cultivate patient peer-listening "
                "conversations without social performance."
            ],
            clear_stress_comm_insights=True,
        ),
    ),
)

SAM_ENRICHED_UPDATES: dict[str, object] = {
    "answered_count": 10,
    "interests": [
        "Civic climate resilience maps",
        "Quiet botanical sketching",
        "Acoustic coffeehouse mornings",
    ],
    "goals": ["Co-build a small campus sustainability map with thoughtful engineers"],
    "values": [
        "Unrushed attentive listening and calm integrity",
        "Caring about everyday human usability without ego",
    ],
    "coping_style": (
        "Steadies through a quiet outdoor walk before talking honestly with one calm friend."
    ),
    "communication_style": "Thoughtful, warm, steady notes before calm tea catch-ups.",
    "conflict_style": "Gentle curiosity first, focusing on repair over blame.",
    "strengths": ["Grounded field empathy and visual noticing"],
    "growth_areas": ["Speaking up confidently inside fast debates"],
    "looking_for": ["friend", "project", "study"],
    "availability_windows": ["weekday afternoons", "sunday afternoons"],
}
