
from pathlib import Path

import pandas as pd

from database import SessionLocal
from models import Experiment, Measurement

csv_path = Path(__file__).resolve().parent.parent / "data" / "instrument_readings.csv"

df = pd.read_csv(csv_path)

required = [
    "experiment_id",
    "measurement_type",
    "measurement_value",
    "measurement_unit"
]

if df[required].isnull().any().any():
    raise ValueError("CSV contains missing required values")

with SessionLocal() as db:
    try:
        for row in df.to_dict(orient="records"):
            experiment_id = int(row["experiment_id"])

            if db.get(Experiment, experiment_id) is None:
                raise ValueError(f"Unknown experiment: {experiment_id}")

            measurement = Measurement(
                experiment_id=experiment_id,
                measurement_type=str(row["measurement_type"]),
                measurement_value=float(row["measurement_value"]),
                measurement_unit=str(row["measurement_unit"])
            )

            db.add(measurement)

        db.commit()
        print(f"Imported {len(df)} measurements")

    except Exception:
        db.rollback()
        raise
