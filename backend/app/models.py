"""SQLAlchemy models for GulfHomes."""

from sqlalchemy import Column, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from .database import Base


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
    """A property saved by a user (Day 1: user identified by email)."""

    __tablename__ = "saved_properties"
    __table_args__ = (
        UniqueConstraint("user_email", "property_id", name="uq_saved_user_property"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String(120), nullable=False, index=True)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)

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
