"""Backend tests for GulfHomes Day 6 (auth and saved properties under the
logged-in user)."""

import os

os.environ["DATABASE_URL"] = "sqlite:///./test_gulfhomes.db"

from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app
from app.seed import DEMO_USER_EMAIL, DEMO_USER_PASSWORD, seed_sample_data
from app.database import SessionLocal

client = TestClient(app)


def register(email: str, password: str = "secret123", name: str = "Test User"):
    """Register a user and return (token, user dict)."""
    response = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": password, "role": "buyer"},
    )
    assert response.status_code == 201, response.text
    data = response.json()
    return data["access_token"], data["user"]


def auth_headers(token: str):
    return {"Authorization": f"Bearer {token}"}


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
    token, _user = register("saver@example.com")
    created = client.post(
        "/api/saved/", json={"property_id": 2}, headers=auth_headers(token)
    )
    assert created.status_code == 201
    listed = client.get("/api/saved/", headers=auth_headers(token))
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["property_id"] == 2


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
    token, _user = register("dup@example.com")
    first = client.post(
        "/api/saved/", json={"property_id": 3}, headers=auth_headers(token)
    )
    assert first.status_code == 201
    second = client.post(
        "/api/saved/", json={"property_id": 3}, headers=auth_headers(token)
    )
    assert second.status_code == 200
    assert second.json()["id"] == first.json()["id"]
    listed = client.get("/api/saved/", headers=auth_headers(token))
    assert len(listed.json()) == 1


def test_save_missing_property_404():
    token, _user = register("missing@example.com")
    response = client.post(
        "/api/saved/", json={"property_id": 999}, headers=auth_headers(token)
    )
    assert response.status_code == 404


def test_unsave_property():
    token, _user = register("unsave@example.com")
    created = client.post(
        "/api/saved/", json={"property_id": 4}, headers=auth_headers(token)
    )
    assert created.status_code == 201
    removed = client.delete(
        "/api/saved/?property_id=4", headers=auth_headers(token)
    )
    assert removed.status_code == 204
    listed = client.get("/api/saved/", headers=auth_headers(token))
    assert listed.json() == []


def test_unsave_missing_property_404():
    token, _user = register("nobody@example.com")
    response = client.delete(
        "/api/saved/?property_id=4", headers=auth_headers(token)
    )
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
    token, _user = register("savedprops@example.com")
    for property_id in (1, 3):
        created = client.post(
            "/api/saved/",
            json={"property_id": property_id},
            headers=auth_headers(token),
        )
        assert created.status_code == 201
    response = client.get("/api/saved/properties", headers=auth_headers(token))
    assert response.status_code == 200
    props = response.json()
    assert [p["id"] for p in props] == [1, 3]
    assert props[0]["title"] == "Marina View 2 Bedroom Apartment"
    assert props[0]["city"]["name"] == "Dubai"
    assert props[1]["title"] == "Corniche Sea View Apartment"
    assert props[1]["city"]["name"] == "Abu Dhabi"


def test_list_saved_properties_empty_for_new_user():
    token, _user = register("fresh@example.com")
    response = client.get("/api/saved/properties", headers=auth_headers(token))
    assert response.status_code == 200
    assert response.json() == []


def test_list_saved_properties_after_unsave():
    token, _user = register("savedprops2@example.com")
    client.post("/api/saved/", json={"property_id": 6}, headers=auth_headers(token))
    client.post("/api/saved/", json={"property_id": 7}, headers=auth_headers(token))
    removed = client.delete(
        "/api/saved/?property_id=6", headers=auth_headers(token)
    )
    assert removed.status_code == 204
    response = client.get("/api/saved/properties", headers=auth_headers(token))
    assert response.status_code == 200
    assert [p["id"] for p in response.json()] == [7]


# --- Day 6: auth ---


def test_register_returns_token_and_user():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Aisha Khan",
            "email": "aisha@example.com",
            "password": "secret123",
            "role": "buyer",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["email"] == "aisha@example.com"
    assert data["user"]["name"] == "Aisha Khan"
    assert data["user"]["role"] == "buyer"
    assert "hashed_password" not in data["user"]
    assert "password" not in data["user"]


def test_register_duplicate_email_400():
    client.post(
        "/api/auth/register",
        json={
            "name": "First",
            "email": "dupe@example.com",
            "password": "secret123",
            "role": "buyer",
        },
    )
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Second",
            "email": "dupe@example.com",
            "password": "secret123",
            "role": "buyer",
        },
    )
    assert response.status_code == 400


def test_register_invalid_email_422():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "No Email",
            "email": "not-an-email",
            "password": "secret123",
            "role": "buyer",
        },
    )
    assert response.status_code == 422


def test_register_short_password_422():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Short Pass",
            "email": "shortpass@example.com",
            "password": "123",
            "role": "buyer",
        },
    )
    assert response.status_code == 422


def test_register_invalid_role_400():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Wrong Role",
            "email": "wrongrole@example.com",
            "password": "secret123",
            "role": "admin",
        },
    )
    assert response.status_code == 400


def test_login_success():
    register("logmein@example.com", password="mypassword9")
    response = client.post(
        "/api/auth/login",
        json={"email": "logmein@example.com", "password": "mypassword9"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["email"] == "logmein@example.com"


def test_login_wrong_password_401():
    register("wrongpass@example.com", password="correct-horse")
    response = client.post(
        "/api/auth/login",
        json={"email": "wrongpass@example.com", "password": "wrong-horse"},
    )
    assert response.status_code == 401


def test_login_unknown_email_401():
    response = client.post(
        "/api/auth/login",
        json={"email": "ghost@example.com", "password": "whatever123"},
    )
    assert response.status_code == 401


def test_me_returns_user():
    token, user = register("me@example.com")
    response = client.get("/api/auth/me", headers=auth_headers(token))
    assert response.status_code == 200
    assert response.json()["email"] == "me@example.com"
    assert response.json()["id"] == user["id"]


def test_me_requires_token_401():
    assert client.get("/api/auth/me").status_code == 401
    assert (
        client.get(
            "/api/auth/me", headers={"Authorization": "Bearer not-a-real-token"}
        ).status_code
        == 401
    )


def test_saved_endpoints_require_auth_401():
    assert client.get("/api/saved/").status_code == 401
    assert client.get("/api/saved/properties").status_code == 401
    assert client.post("/api/saved/", json={"property_id": 1}).status_code == 401
    assert client.delete("/api/saved/?property_id=1").status_code == 401


def test_saved_properties_isolated_between_users():
    token_a, _a = register("user-a@example.com")
    token_b, _b = register("user-b@example.com")
    created = client.post(
        "/api/saved/", json={"property_id": 1}, headers=auth_headers(token_a)
    )
    assert created.status_code == 201
    mine = client.get("/api/saved/", headers=auth_headers(token_a))
    assert len(mine.json()) == 1
    theirs = client.get("/api/saved/", headers=auth_headers(token_b))
    assert theirs.json() == []
    props = client.get("/api/saved/properties", headers=auth_headers(token_b))
    assert props.json() == []


def test_demo_user_can_login():
    response = client.post(
        "/api/auth/login",
        json={"email": DEMO_USER_EMAIL, "password": DEMO_USER_PASSWORD},
    )
    assert response.status_code == 200
    assert response.json()["user"]["email"] == DEMO_USER_EMAIL
