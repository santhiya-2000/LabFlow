
from datetime import datetime, timezone
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from database import get_db
from main import app
from models import Experiment


@pytest.fixture
def mock_db():
    db = MagicMock()

    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    yield db

    app.dependency_overrides.clear()


@pytest.fixture
def client(mock_db):
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def experiment():
    return Experiment(
        id=5,
        name="Antibody Stability Test",
        scientist="Santhiya",
        sample_id="AB-005",
        temperature_c=25,
        duration_hours=10,
        created_at=datetime.now(timezone.utc),
    )


def test_get_experiment_success(client, mock_db, experiment):
    mock_db.get.return_value = experiment

    response = client.get("/experiments/5")

    assert response.status_code == 200
    assert response.json()["name"] == "Antibody Stability Test"
    mock_db.get.assert_called_once_with(Experiment, 5)


def test_get_experiment_not_found(client, mock_db):
    mock_db.get.return_value = None

    response = client.get("/experiments/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Experiment not found"


def test_update_experiment(client, mock_db, experiment):
    mock_db.get.return_value = experiment

    payload = {
        "name": "Updated Antibody Test",
        "scientist": "Santhiya",
        "sample_id": "AB-005",
        "temperature_c": 30,
        "duration_hours": 10,
    }

    response = client.put("/experiments/5", json=payload)

    assert response.status_code == 200
    assert response.json()["temperature_c"] == 30
    assert experiment.name == "Updated Antibody Test"
    mock_db.commit.assert_called_once()


def test_delete_experiment(client, mock_db, experiment):
    mock_db.get.return_value = experiment

    response = client.delete("/experiments/5")

    assert response.status_code == 204
    assert response.content == b""
    mock_db.delete.assert_called_once_with(experiment)
    mock_db.commit.assert_called_once()


def test_update_database_failure(client, mock_db, experiment):
    mock_db.get.return_value = experiment
    mock_db.commit.side_effect = SQLAlchemyError("Database failure")

    payload = {
        "name": "Updated Test",
        "scientist": "Santhiya",
        "sample_id": "AB-005",
        "temperature_c": 30,
        "duration_hours": 10,
    }

    response = client.put("/experiments/5", json=payload)

    assert response.status_code == 500
    assert response.json()["detail"] == "Unable to update experiment"
    mock_db.rollback.assert_called_once()


def test_invalid_duration(client, mock_db):
    payload = {
        "name": "Invalid Experiment",
        "scientist": "Santhiya",
        "sample_id": "AB-006",
        "temperature_c": 25,
        "duration_hours": -5,
    }

    response = client.post("/experiments", json=payload)

    assert response.status_code == 422
    mock_db.add.assert_not_called()
    mock_db.commit.assert_not_called()
