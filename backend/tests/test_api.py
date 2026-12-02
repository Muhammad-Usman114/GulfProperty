"""Backend tests for GulfHomes Day 1."""

import os

os.environ["DATABASE_URL"] = "sqlite:///./test_gulfhomes.db"

from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app
from app.seed import seed_sample_data
from app.database import SessionLocal

client = TestClient(app)


def setup_module():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_sample_data(db)
    finally:
        db.close()


def teardown_module():
    Base.metadata.drop_all(bind=engine)
    if os.path.exists("test_gulfhomes.db"):
        os.remove("test_gulfhomes.db")


def test_health():
    response = client.get("/api/health/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "gulfhomes"}


def test_list_cities():
    response = client.get("/api/cities/")
    assert response.status_code == 200
    names = [c["name"] for c in response.json()]
    assert names == ["Abu Dhabi", "Doha", "Dubai", "Jeddah", "Riyadh"]


def test_list_properties_sample_data():
    response = client.get("/api/properties/")
    assert response.status_code == 200
    props = response.json()
    assert len(props) == 6
    assert all(p["is_sample"] == 1 for p in props)
    assert {p["city"]["name"] for p in props} == {
        "Dubai",
        "Abu Dhabi",
        "Riyadh",
        "Jeddah",
        "Doha",
    }


def test_filter_properties_by_city():
    response = client.get("/api/properties/?city=Dubai")
    assert response.status_code == 200
    assert len(response.json()) == 2


def test_get_property_detail():
    response = client.get("/api/properties/1")
    assert response.status_code == 200
    assert response.json()["title"] == "Marina View 2 Bedroom Apartment"
    assert response.json()["city"]["name"] == "Dubai"


def test_get_missing_property_404():
    response = client.get("/api/properties/999")
    assert response.status_code == 404


def test_create_and_list_review():
    payload = {
        "author_name": "Test User",
        "rating": 5,
        "comment": "Great location.",
        "property_id": 1,
    }
    created = client.post("/api/reviews/", json=payload)
    assert created.status_code == 201
    listed = client.get("/api/properties/1/reviews")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["author_name"] == "Test User"


def test_save_property():
    payload = {"user_email": "test@example.com", "property_id": 2}
    created = client.post("/api/saved/", json=payload)
    assert created.status_code == 201
    listed = client.get("/api/saved/?user_email=test@example.com")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
