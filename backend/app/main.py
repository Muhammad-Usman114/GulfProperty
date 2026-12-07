"""GulfHomes FastAPI backend.

Run locally with:
    uvicorn app.main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect

from . import models
from .database import Base, engine
from .routers import api, auth
from .seed import seed_sample_data
from .database import SessionLocal

app = FastAPI(title="GulfHomes API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(api.router, prefix="/api")


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    # Day 6: saved_properties moved from a demo-guest user_email column to
    # a user_id foreign key. A database created before Day 6 still has the
    # old table, so drop it (its demo saves are throwaway) and recreate it
    # in the new shape instead of crashing on the first save.
    inspector = inspect(engine)
    if "saved_properties" in inspector.get_table_names():
        columns = {c["name"] for c in inspector.get_columns("saved_properties")}
        if "user_id" not in columns:
            models.SavedProperty.__table__.drop(bind=engine)
            Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_sample_data(db)
    finally:
        db.close()
