
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

# pydantic model for experiment creation
class ExperimentCreate(BaseModel):
    name: str = Field(min_length=1)
    scientist: str = Field(min_length=1)
    sample_id: str = Field(min_length=1)
    temperature_c: float
    duration_hours: int = Field(gt=0)
experiments = []

@app.get("/")
def home():
    return {"message": "LabFlow API is running"}

@app.post("/experiments", status_code=201)
def create_experiment(experiment: ExperimentCreate):
    new_experiment = experiment.model_dump()

    new_experiment["id"] = len(experiments) + 1

    experiments.append(new_experiment)

    return new_experiment


@app.get("/experiments")
def get_experiments():
    return experiments


@app.get("/experiments/{experiment_id}")
def get_experiment(experiment_id: int):
    for experiment in experiments:
        if experiment["id"] == experiment_id:
            return experiment

    raise HTTPException(
        status_code=404,
        detail="Experiment not found"
    )
