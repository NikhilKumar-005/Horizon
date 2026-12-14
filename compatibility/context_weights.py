from typing import Dict
from .models import MatchingMode

# Weights per matching context across the 4 evaluable dimensions.
# Weights must sum to 1.0.
# If any dimension cannot be evaluated due to missing optional inputs,
# the active dimensions are dynamically renormalized!

CONTEXT_WEIGHTS: Dict[MatchingMode, Dict[str, float]] = {
    "friendship": {
        "similarity": 0.30,
        "alignment": 0.35,
        "complementarity": 0.15,
        "practical_fit": 0.20,
    },
    "project_collaborator": {
        "similarity": 0.10,
        "alignment": 0.30,
        "complementarity": 0.40,  # Skill synergy and problem-solving balance dominate
        "practical_fit": 0.20,
    },
    "study_partner": {
        "similarity": 0.25,
        "alignment": 0.25,
        "complementarity": 0.20,
        "practical_fit": 0.30,  # Schedule and study tempo are vital
    },
    "creative_partner": {
        "similarity": 0.20,
        "alignment": 0.35,
        "complementarity": 0.30,
        "practical_fit": 0.15,
    },
    "professional_networking": {
        "similarity": 0.20,
        "alignment": 0.40,
        "complementarity": 0.25,
        "practical_fit": 0.15,
    },
}
