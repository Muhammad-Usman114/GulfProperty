"""Register, login and current-user endpoints for GulfHomes (Day 6)."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/auth", tags=["auth"])

ROLES = ("buyer", "agent")


@router.post("/register", response_model=schemas.AuthOut, status_code=201)
def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    """Create an account and return a JWT for it."""
    email = payload.email.strip().lower()
    if payload.role not in ROLES:
        raise HTTPException(status_code=400, detail="Role must be buyer or agent")
    existing = db.query(models.User).filter(models.User.email == email).first()
    if existing is not None:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists",
        )
    user = models.User(
        name=payload.name.strip(),
        email=email,
        hashed_password=auth.hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {
        "access_token": auth.create_access_token(user.id),
        "token_type": "bearer",
        "user": user,
    }


@router.post("/login", response_model=schemas.AuthOut)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    """Log in with email and password and return a fresh JWT."""
    user = (
        db.query(models.User)
        .filter(models.User.email == payload.email.strip().lower())
        .first()
    )
    if user is None or not auth.verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
        )
    return {
        "access_token": auth.create_access_token(user.id),
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(auth.get_current_user)):
    """The logged-in user's profile (401 without a valid token)."""
    return current_user
