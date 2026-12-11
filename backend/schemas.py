
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ExperimentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    scientist: str = Field(min_length=1, max_length=100)
    sample_id: str = Field(min_length=1, max_length=50)
    temperature_c: float = Field(ge=-273.15)
    duration_hours: int = Field(gt=0)


class ExperimentUpdate(ExperimentCreate):
    pass


class ExperimentResponse(ExperimentCreate):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
