
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Experiment

app = FastAPI()


class ExperimentCreate(BaseModel):
    name: str = Field(min_length=1)
    scientist: str = Field(min_length=1)
    sample_id: str = Field(min_length=1)
    temperature_c: float
    duration_hours: int = Field(gt=0)


@app.get("/")
def home():
    return {"message": "LabFlow API is running"}


@app.post("/experiments", status_code=201)
def create_experiment(
    experiment: ExperimentCreate,
    db: Session = Depends(get_db)
):
    new_experiment = Experiment(**experiment.model_dump())

    db.add(new_experiment)
    db.commit()
    db.refresh(new_experiment)

    return new_experiment


@app.get("/experiments")
def get_experiments(db: Session = Depends(get_db)):
    statement = select(Experiment).order_by(Experiment.id)

    experiments = db.scalars(statement).all()

    return experiments


@app.get("/experiments/{experiment_id}")
def get_experiment(
    experiment_id: int,
    db: Session = Depends(get_db)
):
    experiment = db.get(Experiment, experiment_id)

    if experiment is None:
        raise HTTPException(
            status_code=404,
            detail="Experiment not found"
        )

    return experiment
