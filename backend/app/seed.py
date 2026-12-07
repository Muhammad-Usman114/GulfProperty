"""Seed data for GulfHomes Day 2.

Twelve properties across the five Gulf cities, served by the FastAPI API
(frontend reads them live from Day 2). They are still seeded demo listings
(is_sample=1), to be replaced by real listings as the project grows.
"""

from sqlalchemy.orm import Session

from . import auth, models

# Demo login for trying out the site (Day 6). A real account can be
# created from the Register page instead.
DEMO_USER_EMAIL = "demo@gulfhomes.local"
DEMO_USER_PASSWORD = "demo1234"

SAMPLE_CITIES = [
    {"name": "Dubai", "country": "United Arab Emirates", "currency": "AED"},
    {"name": "Abu Dhabi", "country": "United Arab Emirates", "currency": "AED"},
    {"name": "Riyadh", "country": "Saudi Arabia", "currency": "SAR"},
    {"name": "Jeddah", "country": "Saudi Arabia", "currency": "SAR"},
    {"name": "Doha", "country": "Qatar", "currency": "QAR"},
]

SAMPLE_AGENTS = [
    {
        "name": "Sara Al Mansouri",
        "agency": "Golden Sands Realty",
        "phone": "+971 50 000 0001",
        "email": "sara@example.com",
    },
    {
        "name": "Omar Khalid",
        "agency": "Gulf Horizon Properties",
        "phone": "+966 55 000 0002",
        "email": "omar@example.com",
    },
    {
        "name": "Layla Haddad",
        "agency": "Pearl Gate Realty",
        "phone": "+974 55 000 0003",
        "email": "layla@example.com",
    },
]

SAMPLE_PROPERTIES = [
    {
        "title": "Marina View 2 Bedroom Apartment",
        "description": "Bright 2 bedroom apartment with a full Dubai Marina view, "
        "shared pool and gym, 5 minutes from the beach.",
        "property_type": "Apartment",
        "listing_type": "sale",
        "price": 1850000,
        "currency": "AED",
        "bedrooms": 2,
        "bathrooms": 2,
        "area_sqft": 1250,
        "location": "Dubai Marina",
        "city": "Dubai",
        "agent": "Sara Al Mansouri",
        "amenities": "Shared pool, Gym, Beach access, Covered parking",
    },
    {
        "title": "Palm Jumeirah Luxury Villa",
        "description": "Private beach access villa on Palm Jumeirah with a garden, "
        "maids room and covered parking for two cars.",
        "property_type": "Villa",
        "listing_type": "sale",
        "price": 12500000,
        "currency": "AED",
        "bedrooms": 5,
        "bathrooms": 6,
        "area_sqft": 7200,
        "location": "Palm Jumeirah",
        "city": "Dubai",
        "agent": "Sara Al Mansouri",
        "amenities": "Private beach access, Private garden, Maids room, Covered parking",
    },
    {
        "title": "Corniche Sea View Apartment",
        "description": "Modern 3 bedroom apartment on the Corniche with a sea view "
        "balcony, close to the mall and the beach.",
        "property_type": "Apartment",
        "listing_type": "rent",
        "price": 180000,
        "currency": "AED",
        "bedrooms": 3,
        "bathrooms": 3,
        "area_sqft": 1900,
        "location": "Corniche West",
        "city": "Abu Dhabi",
        "agent": "Sara Al Mansouri",
        "amenities": "Sea view balcony, Shared pool, Gym, Covered parking",
    },
    {
        "title": "Al Olaya Smart Studio",
        "description": "Furnished smart studio in Al Olaya, walking distance to the "
        "metro, ideal for professionals working in central Riyadh.",
        "property_type": "Apartment",
        "listing_type": "rent",
        "price": 65000,
        "currency": "SAR",
        "bedrooms": 0,
        "bathrooms": 1,
        "area_sqft": 620,
        "location": "Al Olaya",
        "city": "Riyadh",
        "agent": "Omar Khalid",
        "amenities": "Furnished, Metro nearby, Gym, Covered parking",
    },
    {
        "title": "Al Hamra Family Villa",
        "description": "Spacious 4 bedroom family villa in Al Hamra with a private "
        "garden, driver room and easy access to the corniche.",
        "property_type": "Villa",
        "listing_type": "sale",
        "price": 2950000,
        "currency": "SAR",
        "bedrooms": 4,
        "bathrooms": 5,
        "area_sqft": 4800,
        "location": "Al Hamra",
        "city": "Jeddah",
        "agent": "Omar Khalid",
        "amenities": "Private garden, Driver room, Maids room, Covered parking",
    },
    {
        "title": "The Pearl Marina Apartment",
        "description": "Elegant 2 bedroom apartment on The Pearl with marina views, "
        "a community pool and cafes right below the building.",
        "property_type": "Apartment",
        "listing_type": "sale",
        "price": 2400000,
        "currency": "QAR",
        "bedrooms": 2,
        "bathrooms": 2,
        "area_sqft": 1450,
        "location": "The Pearl",
        "city": "Doha",
        "agent": "Layla Haddad",
        "amenities": "Marina view, Community pool, Covered parking",
    },
    {
        "title": "Downtown 1 Bedroom Apartment",
        "description": "Bright 1 bedroom apartment in Downtown Dubai with a Burj "
        "Khalifa view, shared pool and gym, steps from Dubai Mall.",
        "property_type": "Apartment",
        "listing_type": "sale",
        "price": 1450000,
        "currency": "AED",
        "bedrooms": 1,
        "bathrooms": 1,
        "area_sqft": 780,
        "location": "Downtown Dubai",
        "city": "Dubai",
        "agent": "Sara Al Mansouri",
        "amenities": "Burj Khalifa view, Shared pool, Gym",
    },
    {
        "title": "Al Reem Island 2 Bedroom Apartment",
        "description": "Modern 2 bedroom apartment on Al Reem Island with canal "
        "views, a community pool and easy access to the city centre.",
        "property_type": "Apartment",
        "listing_type": "rent",
        "price": 130000,
        "currency": "AED",
        "bedrooms": 2,
        "bathrooms": 2,
        "area_sqft": 1150,
        "location": "Al Reem Island",
        "city": "Abu Dhabi",
        "agent": "Sara Al Mansouri",
        "amenities": "Canal view, Community pool, Covered parking",
    },
    {
        "title": "Al Malqa Family Villa",
        "description": "New 3 bedroom family villa in Al Malqa with a private "
        "garden, maids room and covered parking for two cars.",
        "property_type": "Villa",
        "listing_type": "sale",
        "price": 1850000,
        "currency": "SAR",
        "bedrooms": 3,
        "bathrooms": 4,
        "area_sqft": 3200,
        "location": "Al Malqa",
        "city": "Riyadh",
        "agent": "Omar Khalid",
        "amenities": "Private garden, Maids room, Covered parking",
    },
    {
        "title": "Al Rawdah 3 Bedroom Apartment",
        "description": "Spacious 3 bedroom apartment in Al Rawdah, close to the "
        "corniche and the mall, with a shared pool and gym.",
        "property_type": "Apartment",
        "listing_type": "rent",
        "price": 95000,
        "currency": "SAR",
        "bedrooms": 3,
        "bathrooms": 2,
        "area_sqft": 1650,
        "location": "Al Rawdah",
        "city": "Jeddah",
        "agent": "Omar Khalid",
        "amenities": "Shared pool, Gym, Covered parking",
    },
    {
        "title": "West Bay 1 Bedroom Apartment",
        "description": "Stylish 1 bedroom apartment in West Bay with skyline "
        "views, a shared pool and gym, minutes from the Corniche.",
        "property_type": "Apartment",
        "listing_type": "sale",
        "price": 1150000,
        "currency": "QAR",
        "bedrooms": 1,
        "bathrooms": 1,
        "area_sqft": 850,
        "location": "West Bay",
        "city": "Doha",
        "agent": "Layla Haddad",
        "amenities": "Skyline view, Shared pool, Gym",
    },
    {
        "title": "JVC 3 Bedroom Townhouse",
        "description": "Modern 3 bedroom townhouse in Jumeirah Village Circle "
        "with a private garden, maids room and community pool.",
        "property_type": "Townhouse",
        "listing_type": "sale",
        "price": 2600000,
        "currency": "AED",
        "bedrooms": 3,
        "bathrooms": 4,
        "area_sqft": 2900,
        "location": "Jumeirah Village Circle",
        "city": "Dubai",
        "agent": "Sara Al Mansouri",
        "amenities": "Private garden, Maids room, Community pool",
    },
]


def seed_sample_data(db: Session) -> dict:
    """Insert the sample cities, agents and properties if tables are empty."""
    # The demo login exists on every database, seeded or not, so it is
    # created first and independently of the property seed below.
    if db.query(models.User).filter(models.User.email == DEMO_USER_EMAIL).first() is None:
        db.add(
            models.User(
                name="Demo User",
                email=DEMO_USER_EMAIL,
                hashed_password=auth.hash_password(DEMO_USER_PASSWORD),
                role="buyer",
            )
        )
        db.commit()

    if db.query(models.City).count() > 0:
        return {"seeded": False, "reason": "cities already exist"}

    cities = {}
    for data in SAMPLE_CITIES:
        city = models.City(**data)
        db.add(city)
        db.flush()
        cities[city.name] = city

    agents = {}
    for data in SAMPLE_AGENTS:
        agent = models.Agent(**data)
        db.add(agent)
        db.flush()
        agents[agent.name] = agent

    for data in SAMPLE_PROPERTIES:
        prop = models.Property(
            title=data["title"],
            description=data["description"],
            property_type=data["property_type"],
            listing_type=data["listing_type"],
            price=data["price"],
            currency=data["currency"],
            bedrooms=data["bedrooms"],
            bathrooms=data["bathrooms"],
            area_sqft=data["area_sqft"],
            location=data["location"],
            amenities=data.get("amenities", ""),
            city_id=cities[data["city"]].id,
            agent_id=agents[data["agent"]].id,
            is_sample=1,
        )
        db.add(prop)

    db.commit()
    return {
        "seeded": True,
        "cities": len(SAMPLE_CITIES),
        "agents": len(SAMPLE_AGENTS),
        "properties": len(SAMPLE_PROPERTIES),
    }
