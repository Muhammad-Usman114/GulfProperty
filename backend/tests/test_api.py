"""Backend tests for GulfHomes Day 5 (agents, create listing)."""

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
    assert len(props) == 12
    assert all(p["is_sample"] == 1 for p in props)
    assert {p["city"]["name"] for p in props} == {
        "Dubai",
        "Abu Dhabi",
        "Riyadh",
        "Jeddah",
        "Doha",
    }
    counts = {}
    for p in props:
        counts[p["city"]["name"]] = counts.get(p["city"]["name"], 0) + 1
    assert counts == {
        "Dubai": 4,
        "Abu Dhabi": 2,
        "Riyadh": 2,
        "Jeddah": 2,
        "Doha": 2,
    }


def test_filter_properties_by_city():
    response = client.get("/api/properties/?city=Dubai")
    assert response.status_code == 200
    assert len(response.json()) == 4


def test_filter_properties_by_type():
    response = client.get("/api/properties/?property_type=Villa")
    assert response.status_code == 200
    assert len(response.json()) == 3
    assert all(p["property_type"] == "Villa" for p in response.json())


def test_filter_properties_by_price_range():
    response = client.get("/api/properties/?min_price=2000000")
    assert response.status_code == 200
    assert len(response.json()) == 4
    response = client.get("/api/properties/?max_price=200000")
    assert response.status_code == 200
    assert len(response.json()) == 4
    assert all(p["price"] <= 200000 for p in response.json())


def test_filter_properties_by_min_bedrooms():
    response = client.get("/api/properties/?min_bedrooms=3")
    assert response.status_code == 200
    assert len(response.json()) == 6
    assert all(p["bedrooms"] >= 3 for p in response.json())


def test_filter_properties_combined():
    response = client.get("/api/properties/?city=Dubai&property_type=Apartment")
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


def test_search_properties_by_keyword():
    response = client.get("/api/properties/?search=Marina")
    assert response.status_code == 200
    titles = [p["title"] for p in response.json()]
    assert "Marina View 2 Bedroom Apartment" in titles
    assert "The Pearl Marina Apartment" in titles
    assert all(
        "marina" in (p["title"] + p["location"] + p["description"]).lower()
        for p in response.json()
    )


def test_search_properties_by_city_name():
    response = client.get("/api/properties/?search=Doha")
    assert response.status_code == 200
    assert len(response.json()) == 2
    assert all(p["city"]["name"] == "Doha" for p in response.json())


def test_search_properties_no_match():
    response = client.get("/api/properties/?search=zzz-no-such-place")
    assert response.status_code == 200
    assert response.json() == []


def test_search_combined_with_city_filter():
    response = client.get("/api/properties/?search=Apartment&city=Dubai")
    assert response.status_code == 200
    assert len(response.json()) == 2
    assert all(p["city"]["name"] == "Dubai" for p in response.json())


def test_property_amenities_in_response():
    response = client.get("/api/properties/1")
    assert response.status_code == 200
    assert response.json()["amenities"] == [
        "Shared pool",
        "Gym",
        "Beach access",
        "Covered parking",
    ]


def test_save_property_idempotent():
    payload = {"user_email": "dup@example.com", "property_id": 3}
    first = client.post("/api/saved/", json=payload)
    assert first.status_code == 201
    second = client.post("/api/saved/", json=payload)
    assert second.status_code == 200
    assert second.json()["id"] == first.json()["id"]
    listed = client.get("/api/saved/?user_email=dup@example.com")
    assert len(listed.json()) == 1


def test_save_missing_property_404():
    response = client.post(
        "/api/saved/", json={"user_email": "test@example.com", "property_id": 999}
    )
    assert response.status_code == 404


def test_unsave_property():
    payload = {"user_email": "unsave@example.com", "property_id": 4}
    created = client.post("/api/saved/", json=payload)
    assert created.status_code == 201
    removed = client.delete(
        "/api/saved/?user_email=unsave@example.com&property_id=4"
    )
    assert removed.status_code == 204
    listed = client.get("/api/saved/?user_email=unsave@example.com")
    assert listed.json() == []


def test_unsave_missing_property_404():
    response = client.delete("/api/saved/?user_email=nobody@example.com&property_id=4")
    assert response.status_code == 404


def test_list_agents():
    response = client.get("/api/agents/")
    assert response.status_code == 200
    agents = response.json()
    assert len(agents) == 3
    names = [a["name"] for a in agents]
    assert "Sara Al Mansouri" in names
    assert "Layla Haddad" in names
    assert all(a["agency"] for a in agents)


def test_create_property():
    payload = {
        "title": "Test Marina Studio",
        "description": "A bright studio near the marina.",
        "property_type": "Apartment",
        "listing_type": "sale",
        "price": 950000,
        "currency": "AED",
        "bedrooms": 1,
        "bathrooms": 1,
        "area_sqft": 620,
        "location": "Dubai Marina",
        "amenities": ["Shared pool", "Gym"],
        "city_id": 1,
        "agent_id": 1,
    }
    created = client.post("/api/properties/", json=payload)
    assert created.status_code == 201
    data = created.json()
    assert data["title"] == "Test Marina Studio"
    assert data["city"]["name"] == "Dubai"
    assert data["agent"]["name"] == "Sara Al Mansouri"
    assert data["amenities"] == ["Shared pool", "Gym"]
    # New listings are not sample data.
    assert data["is_sample"] == 0
    # The new listing shows up in the list and on the agent dashboard data.
    listed = client.get("/api/properties/?search=Test%20Marina%20Studio")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["id"] == data["id"]


def test_create_property_unknown_city_400():
    payload = {
        "title": "Nowhere Home",
        "property_type": "Villa",
        "listing_type": "sale",
        "price": 100000,
        "currency": "AED",
        "city_id": 999,
    }
    response = client.post("/api/properties/", json=payload)
    assert response.status_code == 400


def test_create_property_invalid_price_422():
    payload = {
        "title": "Free Home",
        "property_type": "Apartment",
        "listing_type": "sale",
        "price": 0,
        "currency": "AED",
        "city_id": 1,
    }
    response = client.post("/api/properties/", json=payload)
    assert response.status_code == 422


def test_list_saved_properties_returns_full_objects():
    user = "savedprops@example.com"
    for property_id in (1, 3):
        created = client.post(
            "/api/saved/", json={"user_email": user, "property_id": property_id}
        )
        assert created.status_code == 201
    response = client.get(f"/api/saved/properties?user_email={user}")
    assert response.status_code == 200
    props = response.json()
    assert [p["id"] for p in props] == [1, 3]
    assert props[0]["title"] == "Marina View 2 Bedroom Apartment"
    assert props[0]["city"]["name"] == "Dubai"
    assert props[1]["title"] == "Corniche Sea View Apartment"
    assert props[1]["city"]["name"] == "Abu Dhabi"


def test_list_saved_properties_empty_for_new_user():
    response = client.get("/api/saved/properties?user_email=fresh@example.com")
    assert response.status_code == 200
    assert response.json() == []


def test_list_saved_properties_after_unsave():
    user = "savedprops2@example.com"
    client.post("/api/saved/", json={"user_email": user, "property_id": 6})
    client.post("/api/saved/", json={"user_email": user, "property_id": 7})
    removed = client.delete(
        f"/api/saved/?user_email={user}&property_id=6"
    )
    assert removed.status_code == 204
    response = client.get(f"/api/saved/properties?user_email={user}")
    assert response.status_code == 200
    assert [p["id"] for p in response.json()] == [7]
