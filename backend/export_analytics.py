
import csv
from pathlib import Path

from sqlalchemy import select

from database import SessionLocal
from models import Experiment, Measurement

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)


def export_csv(filename, headers, rows):
    path = DATA_DIR / filename

    with path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(headers)
        writer.writerows(rows)

    print(f"Exported {len(rows)} rows to {path}")


def main():
    with SessionLocal() as db:
        experiments = db.scalars(
            select(Experiment).order_by(Experiment.id)
        ).all()

        measurements = db.scalars(
            select(Measurement).order_by(Measurement.id)
        ).all()

        export_csv(
            "experiments_export.csv",
            ["id", "name", "scientist", "sample_id"],
            [
                [e.id, e.name, e.scientist, e.sample_id]
                for e in experiments
            ],
        )

        export_csv(
            "measurements_export.csv",
            [
                "id",
                "experiment_id",
                "measurement_type",
                "measurement_value",
                "measurement_unit",
            ],
            [
                [
                    m.id,
                    m.experiment_id,
                    m.measurement_type,
                    m.measurement_value,
                    m.measurement_unit,
                ]
                for m in measurements
            ],
        )


if __name__ == "__main__":
    main()
