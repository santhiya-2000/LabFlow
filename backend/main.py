
from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from analytics import router as analytics_router
from database import get_db
from models import Experiment
from sqlalchemy.exc import SQLAlchemyError
from schemas import (
    ExperimentCreate,
    ExperimentUpdate,
    ExperimentResponse
)

app = FastAPI()
app.include_router(analytics_router)

@app.get("/")
def home():
    return {"message": "LabFlow API is running"}


@app.post("/experiments", status_code=201)
def create_experiment(
    experiment: ExperimentCreate,
    db: Session = Depends(get_db)
):
    new_experiment = Experiment(**experiment.model_dump())

    
    try:
        db.add(new_experiment)
        db.commit()
        db.refresh(new_experiment)
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create experiment"
        ) from error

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


@app.put(
    "/experiments/{experiment_id}",
    response_model=ExperimentResponse
)
def update_experiment(
    experiment_id: int,
    data: ExperimentUpdate,
    db: Session = Depends(get_db)
):
    experiment = db.get(Experiment, experiment_id)

    if experiment is None:
        raise HTTPException(
            status_code=404,
            detail="Experiment not found"
        )

    for field, value in data.model_dump().items():
        setattr(experiment, field, value)

    
    try:
        db.commit()
        db.refresh(experiment)
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update experiment"
        ) from error

    return experiment



@app.delete("/experiments/{experiment_id}", status_code=204)
def delete_experiment(
    experiment_id: int,
    db: Session = Depends(get_db)
):
    experiment = db.get(Experiment, experiment_id)

    if experiment is None:
        raise HTTPException(
            status_code=404,
            detail="Experiment not found"
        )

    
    try:
        db.delete(experiment)
        db.commit()
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete experiment"
        ) from error

