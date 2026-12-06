# GulfHomes — Gulf Property Finder

Find your home across the Gulf: Dubai, Abu Dhabi, Riyadh, Jeddah and Doha.
Prices in AED and SAR. Luxury Gulf theme: charcoal black, gold, sand beige,
white.

## Stack

- **Backend:** FastAPI + SQLAlchemy + PostgreSQL (SQLite fallback for local dev)
- **Frontend:** Next.js 14 (App Router) + TypeScript

## Day 5 — agent dashboard and admin add listing

- Agent dashboard is real now: `GET /api/agents/` lists all 3 agents and
  the page shows each agent with their agency, contact details, a listing
  count badge and every one of their listings, each linking through to its
  property detail page. Totals for agents, listings and for-sale value sit
  on top.
- Admin add listing is real now: the form at `/admin` loads cities and
  agents from the API, validates the price, and creates the property
  through `POST /api/properties/` (new listings are marked `is_sample=0`).
  After publishing it shows the new listing with a link to its detail page
  and a button to add another one. The header now has an Add Listing link.
- Backend tests: 28 passing, including the new agents list, create
  listing, unknown-city 400 and invalid-price 422 tests.

## Day 4 — mortgage calculator and saved page

- Mortgage calculator is now wired to a property: the detail page of a
  home for sale has a "Calculate mortgage" button that opens
  `/mortgage?property=<id>`, and the calculator prefills that property's
  price and currency and names the property. It also shows total interest
  and total paid over the loan term. Opened on its own it starts from a
  typical Gulf home price.
- Saved page is real now: `GET /api/saved/properties?user_email=` returns
  the demo guest account's saved homes as full property objects, in the
  order saved, and the page lists them with the same cards as Browse. The
  heart on a card unsaves it and the card leaves the list straight away.
- Backend tests: 24 passing, including the new saved-properties endpoint.
- After pulling, delete the local `gulfhomes.db` once if you have not
  already since Day 3, so the seed runs again with the latest data.

## Day 3 — search, detail polish and saved toggle

- `GET /api/properties/` takes a `search` query that matches title,
  location, description and city name, so the home search bar and the
  browse search box run against the live API together with the city,
  buy/rent, type, price and bedroom filters.
- Properties now carry `amenities` (e.g. Shared pool, Gym, Covered
  parking), seeded for all 12 listings and shown as chips on the detail
  page.
- Saving is a real toggle: `POST /api/saved/` is idempotent (201 first
  save, 200 when already saved) and `DELETE /api/saved/` unsaves (204).
  The heart on every card and the Save button on the detail page use it,
  through a shared saved-state provider. Saving uses a demo guest account
  until login arrives; the full Saved page comes on Day 4.
- Detail page polish: photo gallery (gradient panels labelled by room,
  marked as demo placeholders until real photos exist), price per sqft,
  agent card with avatar initial and tap-to-call / email links, and up to
  3 similar properties in the same city.
- Backend tests: 21 passing, including search, amenities, save
  idempotency and unsave.
- After pulling, delete the local `gulfhomes.db` once so the new
  `amenities` column is created and the seed runs again.

## Day 2 — properties from the API and seed data

- FastAPI `GET /api/properties/` now filters by `city`, `listing_type`,
  `property_type`, `min_price`, `max_price` and `min_bedrooms`.
- Seed data expanded to 12 properties across the 5 Gulf cities (Dubai 4,
  Abu Dhabi 2, Riyadh 2, Jeddah 2, Doha 2) with AED/SAR/QAR prices, and a
  third agent (Layla Haddad, Pearl Gate Realty, Doha).
- Home, Browse and Property Detail pages read live from the API; the
  hardcoded frontend sample data is gone. Browse filters by city, buy/rent,
  property type, price range and minimum bedrooms, all through API query
  parameters. Detail pages also show the agent's agency/phone/email and the
  property's reviews from the API.
- Backend tests: 12 passing, including the new filter tests.

## Day 1 — project setup

- FastAPI backend with models `Property`, `Agent`, `City`, `SavedProperty`
  and `Review`, health endpoint `GET /api/health/`, CORS ready for the
  Next.js frontend.
- Next.js frontend with the gold/charcoal theme, shared Header/Footer and
  9 routes: Home, Browse, Property Detail, Mortgage Calculator, Agent
  Dashboard, Saved, Login, Register, Admin Add Listing. Dashboards and
  login/register are Day 1 placeholders.
- Sample data: 6 properties across the 5 Gulf cities, clearly labelled
  "Sample data" in the UI and `is_sample=1` in the API. Day 2 replaced the
  frontend sample data with live API data and grew the seed to 12
  properties.

## Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API runs at http://localhost:8000. Set `DATABASE_URL` to a PostgreSQL
connection string to use Postgres; without it, a local `gulfhomes.db`
SQLite file is used. See `.env.example`.

Run tests:

```bash
pytest
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at http://localhost:3000. Set `NEXT_PUBLIC_API_URL` to point at
the backend (default http://localhost:8000).

## Project plan

Day 1: project setup (this commit). Later days add real API data in the
frontend, JWT auth, saving properties, reviews and admin listing
submission.
