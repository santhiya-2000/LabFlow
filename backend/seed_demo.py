
import random
from sqlalchemy import select

from database import SessionLocal
from models import Experiment, Measurement

rng = random.Random(42)

SCIENTISTS = [
    "Dr. Maya Chen",
    "Dr. James Wilson",
    "Dr. Priya Raman",
    "Dr. Alex Morgan",
    "Dr. Elena Garcia",
    "Dr. Daniel Kim",
]

ASSAYS = [
    ("Antibody Concentration", "mg/L", 18.0, 3.0),
    ("Cell Viability", "%", 91.0, 4.0),
    ("Protein Purity", "%", 95.0, 2.0),
    ("Optical Density", "AU", 0.85, 0.15),
    ("Buffer pH", "pH", 7.2, 0.3),
]

STUDIES = [
    "Antibody Stability",
    "Cell Culture Assessment",
    "Protein Characterization",
    "Spectrophotometric Analysis",
    "Buffer Optimization",
]

def generate_demo_data():
    created_experiments = 0
    created_measurements = 0

    with SessionLocal() as db:
        try:
            existing_ids = set(
                db.scalars(
                    select(Experiment.sample_id)
                ).all()
            )

            for i in range(30):
                assay_index = i % len(ASSAYS)

                measurement_type, unit, baseline, variation = (
                    ASSAYS[assay_index]
                )

                sample_id = f"SYN-LAB-{i + 1:03d}"

                # Prevent duplicate demo records on reruns.
                if sample_id in existing_ids:
                    continue

                experiment = Experiment(
                    name=f"{STUDIES[assay_index]} - Run {i + 1:02d}",
                    scientist=SCIENTISTS[i % len(SCIENTISTS)],
                    sample_id=sample_id,
                    temperature_c=rng.choice([4, 20, 25, 30, 37]),
                    duration_hours=rng.choice([6, 12, 24, 48, 72]),
                )

                db.add(experiment)
                db.flush()  # Obtain database-generated experiment ID.

                # Eight readings per experiment.
                for _ in range(8):
                    value = rng.gauss(baseline, variation)

                    if unit == "%":
                        value = min(100.0, max(0.0, value))
                    elif unit == "pH":
                        value = min(14.0, max(0.0, value))
                    else:
                        value = max(0.0, value)

                    db.add(
                        Measurement(
                            experiment_id=experiment.id,
                            measurement_type=measurement_type,
                            measurement_value=round(value, 3),
                            measurement_unit=unit,
                        )
                    )
                    created_measurements += 1

                existing_ids.add(sample_id)
                created_experiments += 1

            db.commit()

        except Exception:
            db.rollback()
            raise

    print(f"Created {created_experiments} experiments")
    print(f"Created {created_measurements} measurements")


if __name__ == "__main__":
    generate_demo_data()
