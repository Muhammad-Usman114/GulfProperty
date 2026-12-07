"""Health and property endpoints for GulfHomes."""

from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import JSONResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session

from .. import auth, models, schemas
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
    search: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.Property)
    if city or search:
        query = query.join(models.City)
    if city:
        query = query.filter(models.City.name == city)
    if search:
        needle = f"%{search.strip()}%"
        query = query.filter(
            or_(
                models.Property.title.ilike(needle),
                models.Property.location.ilike(needle),
                models.Property.description.ilike(needle),
                models.City.name.ilike(needle),
            )
        )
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
    data = payload.model_dump()
    data["amenities"] = ", ".join(payload.amenities)
    prop = models.Property(**data, is_sample=0)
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
def list_saved(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    """The logged-in user's saved rows (Day 6: token, not an email param)."""
    return (
        db.query(models.SavedProperty)
        .filter(models.SavedProperty.user_id == current_user.id)
        .order_by(models.SavedProperty.id)
        .all()
    )


@router.get("/saved/properties", response_model=list[schemas.PropertyOut])
def list_saved_properties(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    """Full property objects for the logged-in user's saved properties,
    in the order they were saved. Powers the Saved page (Day 4)."""
    saved = (
        db.query(models.SavedProperty)
        .filter(models.SavedProperty.user_id == current_user.id)
        .order_by(models.SavedProperty.id)
        .all()
    )
    ids = [row.property_id for row in saved]
    if not ids:
        return []
    props = db.query(models.Property).filter(models.Property.id.in_(ids)).all()
    by_id = {prop.id: prop for prop in props}
    return [by_id[prop_id] for prop_id in ids if prop_id in by_id]


@router.post("/saved/", response_model=schemas.SavedPropertyOut)
def save_property(
    payload: schemas.SavedPropertyCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    prop = (
        db.query(models.Property)
        .filter(models.Property.id == payload.property_id)
        .first()
    )
    if prop is None:
        raise HTTPException(status_code=404, detail="Property not found")
    # Idempotent: saving twice returns the existing row (200), while a
    # first save returns 201.
    existing = (
        db.query(models.SavedProperty)
        .filter(
            models.SavedProperty.user_id == current_user.id,
            models.SavedProperty.property_id == payload.property_id,
        )
        .first()
    )
    if existing is not None:
        return existing
    saved = models.SavedProperty(
        user_id=current_user.id, property_id=payload.property_id
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return JSONResponse(
        status_code=201,
        content=schemas.SavedPropertyOut.model_validate(saved).model_dump(),
    )


@router.delete("/saved/", status_code=204)
def unsave_property(
    property_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    saved = (
        db.query(models.SavedProperty)
        .filter(
            models.SavedProperty.user_id == current_user.id,
            models.SavedProperty.property_id == property_id,
        )
        .first()
    )
    if saved is None:
        raise HTTPException(status_code=404, detail="Saved property not found")
    db.delete(saved)
    db.commit()
    return Response(status_code=204)
