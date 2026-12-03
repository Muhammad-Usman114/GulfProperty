"""Health and property endpoints for GulfHomes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter()


@router.get("/health/", response_model=dict)
def health():
    """Service health check."""
    return {"status": "ok", "service": "gulfhomes"}


@router.get("/cities/", response_model=list[schemas.CityOut])
def list_cities(db: Session = Depends(get_db)):
    return db.query(models.City).order_by(models.City.name).all()


@router.get("/agents/", response_model=list[schemas.AgentOut])
def list_agents(db: Session = Depends(get_db)):
    return db.query(models.Agent).order_by(models.Agent.name).all()


@router.get("/properties/", response_model=list[schemas.PropertyOut])
def list_properties(
    city: str | None = None,
    listing_type: str | None = None,
    property_type: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    min_bedrooms: int | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.Property)
    if city:
        query = query.join(models.City).filter(models.City.name == city)
    if listing_type:
        query = query.filter(models.Property.listing_type == listing_type)
    if property_type:
        query = query.filter(models.Property.property_type == property_type)
    if min_price is not None:
        query = query.filter(models.Property.price >= min_price)
    if max_price is not None:
        query = query.filter(models.Property.price <= max_price)
    if min_bedrooms is not None:
        query = query.filter(models.Property.bedrooms >= min_bedrooms)
    return query.order_by(models.Property.id).all()


@router.get("/properties/{property_id}", response_model=schemas.PropertyOut)
def get_property(property_id: int, db: Session = Depends(get_db)):
    prop = db.query(models.Property).filter(models.Property.id == property_id).first()
    if prop is None:
        raise HTTPException(status_code=404, detail="Property not found")
    return prop


@router.post("/properties/", response_model=schemas.PropertyOut, status_code=201)
def create_property(payload: schemas.PropertyCreate, db: Session = Depends(get_db)):
    city = db.query(models.City).filter(models.City.id == payload.city_id).first()
    if city is None:
        raise HTTPException(status_code=400, detail="City not found")
    prop = models.Property(**payload.model_dump(), is_sample=0)
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop


@router.get("/properties/{property_id}/reviews", response_model=list[schemas.ReviewOut])
def list_reviews(property_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Review)
        .filter(models.Review.property_id == property_id)
        .order_by(models.Review.id)
        .all()
    )


@router.post("/reviews/", response_model=schemas.ReviewOut, status_code=201)
def create_review(payload: schemas.ReviewCreate, db: Session = Depends(get_db)):
    prop = (
        db.query(models.Property)
        .filter(models.Property.id == payload.property_id)
        .first()
    )
    if prop is None:
        raise HTTPException(status_code=404, detail="Property not found")
    review = models.Review(**payload.model_dump())
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@router.get("/saved/", response_model=list[schemas.SavedPropertyOut])
def list_saved(user_email: str, db: Session = Depends(get_db)):
    return (
        db.query(models.SavedProperty)
        .filter(models.SavedProperty.user_email == user_email)
        .order_by(models.SavedProperty.id)
        .all()
    )


@router.post("/saved/", response_model=schemas.SavedPropertyOut, status_code=201)
def save_property(payload: schemas.SavedPropertyCreate, db: Session = Depends(get_db)):
    prop = (
        db.query(models.Property)
        .filter(models.Property.id == payload.property_id)
        .first()
    )
    if prop is None:
        raise HTTPException(status_code=404, detail="Property not found")
    saved = models.SavedProperty(**payload.model_dump())
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return saved
