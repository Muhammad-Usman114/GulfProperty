"""SQLAlchemy models for GulfHomes."""

from sqlalchemy import Column, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from .database import Base


class User(Base):
    """A registered GulfHomes user (Day 6: real accounts with JWT auth).
    Passwords are stored only as bcrypt hashes, never in plain text."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, nullable=False, index=True)
    hashed_password = Column(String(200), nullable=False)
    # "buyer" (looking for a home) or "agent" (listing homes).
    role = Column(String(20), nullable=False, default="buyer")

    saved = relationship("SavedProperty", back_populates="user")


class City(Base):
    """A Gulf city where properties are listed."""

    __tablename__ = "cities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    country = Column(String(100), nullable=False)
    currency = Column(String(3), nullable=False, default="AED")

    properties = relationship("Property", back_populates="city")


class Agent(Base):
    """A real-estate agent listing properties."""

    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    agency = Column(String(120), nullable=False, default="")
    phone = Column(String(30), nullable=False, default="")
    email = Column(String(120), nullable=False, default="")

    properties = relationship("Property", back_populates="agent")


class Property(Base):
    """A property listing."""

    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False, default="")
    property_type = Column(String(50), nullable=False, default="Apartment")
    listing_type = Column(String(20), nullable=False, default="sale")
    price = Column(Float, nullable=False)
    currency = Column(String(3), nullable=False, default="AED")
    bedrooms = Column(Integer, nullable=False, default=0)
    bathrooms = Column(Integer, nullable=False, default=0)
    area_sqft = Column(Float, nullable=False, default=0)
    location = Column(String(200), nullable=False, default="")
    # Comma-separated amenities, e.g. "Shared pool, Gym, Covered parking".
    amenities = Column(Text, nullable=False, default="")
    is_sample = Column(Integer, nullable=False, default=1)

    city_id = Column(Integer, ForeignKey("cities.id"), nullable=False)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=True)

    city = relationship("City", back_populates="properties")
    agent = relationship("Agent", back_populates="properties")
    reviews = relationship("Review", back_populates="property")
    saved_by = relationship("SavedProperty", back_populates="property")


class SavedProperty(Base):
    """A property saved by a registered user (Day 6: keyed by the
    logged-in user's id, replacing the Day 1-5 demo guest email)."""

    __tablename__ = "saved_properties"
    __table_args__ = (
        UniqueConstraint("user_id", "property_id", name="uq_saved_user_property"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)

    user = relationship("User", back_populates="saved")
    property = relationship("Property", back_populates="saved_by")


class Review(Base):
    """A review left on a property."""

    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    author_name = Column(String(120), nullable=False)
    rating = Column(Integer, nullable=False, default=5)
    comment = Column(Text, nullable=False, default="")
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)

    property = relationship("Property", back_populates="reviews")
