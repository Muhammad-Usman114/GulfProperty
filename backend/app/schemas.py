"""Pydantic schemas for GulfHomes API responses and requests."""

from pydantic import BaseModel, Field, field_validator


def _split_amenities(value):
    """Accept a comma-separated string (DB column) or a list."""
    if isinstance(value, str):
        return [item.strip() for item in value.split(",") if item.strip()]
    return value


class CityOut(BaseModel):
    id: int
    name: str
    country: str
    currency: str

    class Config:
        from_attributes = True


class AgentOut(BaseModel):
    id: int
    name: str
    agency: str
    phone: str
    email: str

    class Config:
        from_attributes = True


class PropertyOut(BaseModel):
    id: int
    title: str
    description: str
    property_type: str
    listing_type: str
    price: float
    currency: str
    bedrooms: int
    bathrooms: int
    area_sqft: float
    location: str
    amenities: list[str] = []
    city: CityOut
    agent: AgentOut | None = None
    is_sample: int = 1

    @field_validator("amenities", mode="before")
    @classmethod
    def split_amenities(cls, value):
        return _split_amenities(value)

    class Config:
        from_attributes = True


class PropertyCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = ""
    property_type: str = "Apartment"
    listing_type: str = "sale"
    price: float = Field(gt=0)
    currency: str = "AED"
    bedrooms: int = 0
    bathrooms: int = 0
    area_sqft: float = 0
    location: str = ""
    amenities: list[str] = []
    city_id: int
    agent_id: int | None = None


class ReviewOut(BaseModel):
    id: int
    author_name: str
    rating: int
    comment: str
    property_id: int

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    author_name: str = Field(min_length=2, max_length=120)
    rating: int = Field(ge=1, le=5)
    comment: str = ""
    property_id: int


class SavedPropertyOut(BaseModel):
    id: int
    user_id: int
    property_id: int

    class Config:
        from_attributes = True


class SavedPropertyCreate(BaseModel):
    property_id: int


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(
        min_length=3,
        max_length=120,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
    )
    password: str = Field(min_length=6, max_length=128)
    role: str = "buyer"


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str

    class Config:
        from_attributes = True


class AuthOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
