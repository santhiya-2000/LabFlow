
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    Float,
    Identity,
    Integer,
    String,
    func
)

from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column
)


class Base(DeclarativeBase):
    pass


class Experiment(Base):
    __tablename__ = "experiments"

    id: Mapped[int] = mapped_column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    scientist: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    sample_id: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    temperature_c: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    duration_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.current_timestamp(),
        nullable=False
    )

    __table_args__ = (
        CheckConstraint("duration_hours > 0"),
    )
