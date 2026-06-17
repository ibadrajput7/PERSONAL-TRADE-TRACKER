from __future__ import annotations
from pydantic import BaseModel, ConfigDict
from typing import Dict, Any


class DashboardSummary(BaseModel):
    performance: Dict[str, Any]
    discipline: Dict[str, Any]
    edge: Dict[str, Any]
    risk: Dict[str, Any]

    model_config = ConfigDict(from_attributes=True)
