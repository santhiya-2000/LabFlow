
import csv
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/analytics", tags=["Analytics"])

DATA_FILE = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "gold_experiment_summary.csv"
)


class ExperimentMetric(BaseModel):
    experiment_id: int
    experiment_name: str
    scientist: str
    sample_id: str
    measurement_type: str
    measurement_unit: str
    reading_count: int
    avg_value: float
    min_value: float
    max_value: float


@router.get("/summary", response_model=list[ExperimentMetric])
def get_analytics_summary():
    if not DATA_FILE.is_file():
        raise HTTPException(
            status_code=503,
            detail="Gold analytics export is not available"
        )

    try:
        with DATA_FILE.open(
            newline="", encoding="utf-8-sig"
        ) as file:
            reader = csv.DictReader(file)
            return [
                ExperimentMetric.model_validate(row)
                for row in reader
            ]

    except (ValueError, csv.Error) as error:
        raise HTTPException(
            status_code=500,
            detail="Analytics export contains invalid data"
        ) from error
