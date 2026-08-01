from typing import Any, Dict, List
from pydantic import BaseModel, Field
from services.llm import acomplete_json
from schemas.agents import OpportunityItem

RANKING_SYSTEM = """You are the BlackSwan Discovery Ranking Engine.
Your job is to analyze raw opportunities scraped from external APIs and select the TOP 3 most impactful, urgent, and novel opportunities for the user based on their Future Identity and Growth Gap.
For each selected opportunity, you must generate a deep explanation of 'Why This' and 'Why Now', and assign Confidence and Novelty scores.

Prioritize:
- High impact on the user's specific growth gap.
- Low visibility / hidden gems (high novelty).
- Perfect timing / urgency (approaching deadlines).

You MUST output valid JSON matching the schema."""

def build_ranking_user(identity: Dict[str, Any], gap: Dict[str, Any], raw_items: List[Dict[str, Any]]) -> str:
    return f"""User Identity:
{identity}

Growth Gap:
{gap}

Raw Opportunities Discovered:
{raw_items}

Select and rank the top 3 opportunities. Return them as a JSON object with an 'opportunities' list."""

class RankedOpportunities(BaseModel):
    opportunities: List[OpportunityItem] = Field(default_factory=list)

async def rank_discoveries(identity: Dict[str, Any], gap: Dict[str, Any], raw_items: List[Dict[str, Any]]) -> List[OpportunityItem]:
    if not raw_items:
        return []
    
    try:
        ranked = await acomplete_json(
            system=RANKING_SYSTEM,
            user=build_ranking_user(identity, gap, raw_items),
            schema=RankedOpportunities,
            temperature=0.4,
        )
        return ranked.opportunities
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Failed to rank discoveries: {e}")
        return []
