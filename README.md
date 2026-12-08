# GulfHomes — Gulf Property Finder

Find your home across the Gulf: Dubai, Abu Dhabi, Riyadh, Jeddah and Doha.
Browse homes for sale and rent in AED, SAR and QAR, save the ones you like,
work out the mortgage, and list a property of your own.

Luxury Gulf theme: charcoal black, gold, sand beige and white.

## Features

- **Browse and search** — 12 seeded listings across 5 Gulf cities, with live
  filters for city, buy/rent, property type, price range and minimum
  bedrooms, plus full-text search across title, location and description.
- **Property detail** — photo gallery, price per sqft, amenities, agent card
  with tap-to-call and email, reviews, and similar properties in the
  same city.
- **Accounts with real auth** — register and login return a JWT (HS256,
  7 days); passwords are hashed with bcrypt and never stored in plain
  text. The header greets you by name when you are logged in.
- **Saved properties** — save homes with the heart on any card; saves belong
  to your account only, so one user never sees another's list.
- **Mortgage calculator** — linked to any home for sale, prefilled with its
  price and currency, showing monthly payment, total interest and total
  paid.
- **Agent dashboard** — all 3 agents with their listings, listing counts
  and total for-sale value.
- **Admin add listing** — publish a new property through a validated form;
  it appears in Browse and on its own detail page straight away.
- **Reviews** — each property carries reviews from the API.

## Stack

- **Backend:** FastAPI + SQLAlchemy + PostgreSQL (SQLite fallback for local
  dev), JWT auth with PyJWT, bcrypt password hashing, pytest (41 tests)
- **Frontend:** Next.js 14 (App Router) + TypeScript, 11 routes, no extra
  UI framework — custom CSS in the gold/charcoal theme

## Run it locally

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at http://localhost:8000. On first start it creates the
tables, seeds 12 properties, 3 agents and a demo account, and upgrades an
older local database automatically — no need to delete `gulfhomes.db`.

Run the tests:

```bash
cd backend
pytest
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at http://localhost:3000. Type-check and production build:

```bash
npm run build
```

## Demo login

A demo account is seeded for trying the site — no need to register first:

- **Email:** `demo@gulfhomes.local`
- **Password:** `demo1234`

## Deployment

### Backend (any host that runs Python, e.g. Render, Railway, Fly.io)

1. Set the environment variables (see `backend/.env.example`):
   - `DATABASE_URL` — a PostgreSQL connection string, e.g.
     `postgresql://user:password@host:5432/gulfhomes`. Without it the
     backend falls back to a local SQLite file, which does not survive
     restarts on most hosts, so set this for any shared deployment.
   - `GULFHOMES_SECRET_KEY` — a long random string used to sign login
     tokens. Local development uses a built-in dev secret; never ship
     with it. Generate one with `python3 -c "import secrets;
     print(secrets.token_hex(32))"`.
2. Install and start:
   ```bash
   pip install -r requirements.txt
   uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
   The start command creates the tables and seeds the demo data, so the
   first request already has listings.
3. CORS: the backend currently allows `http://localhost:3000` only. Add
   your deployed frontend origin to `allow_origins` in
   `backend/app/main.py` before deploying.

### Frontend (e.g. Vercel)

1. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL, e.g.
   `https://your-api.example.com`. This variable is baked in at build
   time, so set it **before** running `npm run build` — changing it
   afterwards needs a rebuild.
2. Build and deploy:
   ```bash
   npm install
   npm run build
   npm start
   ```
   Without `NEXT_PUBLIC_API_URL` the frontend talks to
   `http://localhost:8000`, which only works for local development.

## API at a glance

| Endpoint | What it does |
| --- | --- |
| `GET /api/health/` | Health check |
| `GET /api/cities/` | The 5 Gulf cities |
| `GET /api/agents/` | All agents with their listings |
| `GET /api/properties/?city=&listing_type=&property_type=&min_price=&max_price=&min_bedrooms=&search=` | Filtered property list |
| `GET /api/properties/{id}` | One property |
| `POST /api/properties/` | Create a listing (admin form) |
| `GET /api/properties/{id}/reviews` | Reviews for a property |
| `POST /api/reviews/` | Add a review |
| `POST /api/auth/register` | Create an account, returns a JWT |
| `POST /api/auth/login` | Login, returns a JWT |
| `GET /api/auth/me` | The logged-in user |
| `GET /api/saved/properties` | Your saved homes (JWT required) |
| `POST /api/saved/` | Save a property (JWT required) |
| `DELETE /api/saved/?property_id=` | Unsave a property (JWT required) |

Full interactive docs are served by FastAPI at `/docs` when the backend
is running.

## Project structure

```
backend/
  app/
    main.py            FastAPI app, CORS, startup (tables, migration, seed)
    database.py        Engine from DATABASE_URL, SQLite fallback
    models.py          Property, Agent, City, SavedProperty, Review, User
    auth.py            JWT creation and verification, bcrypt hashing
    seed.py            12 properties, 3 agents, demo account
    routers/
      api.py           Properties, agents, cities, saved, reviews
      auth.py          Register, login, /me
  tests/test_api.py    41 tests
frontend/
  src/
    app/               11 routes: home, browse, property detail,
                       mortgage, agent dashboard, saved, login,
                       register, admin add listing
    components/        Header, Footer, PropertyCard, SaveButton,
                       SavedProvider, SearchBar, AuthProvider
    lib/api.ts         API client (NEXT_PUBLIC_API_URL)
    data/properties.ts Shared Property type, city list, price formatting
```

## Known limitations

- Listing photos are gradient stand-in panels, labelled as demo photos in
  the UI — there are no real listing photos yet.
- Seeded listings are demo data (`is_sample=1` in the API); listings
  created through the admin form are real entries (`is_sample=0`).
- The demo account (`demo@gulfhomes.local` / `demo1234`) is seeded on
  every fresh database. Change or remove it before a public deployment.

## Build log

**Day 7 — deployment notes, README polish and project wrap-up.**
Deployment notes added (local run, `NEXT_PUBLIC_API_URL`,
`DATABASE_URL`, `GULFHOMES_SECRET_KEY`, CORS origin), README rewritten
as a finished portfolio piece, and the whole site verified end to end:
41 backend tests passing, frontend `tsc` and `next build` clean
(11 routes), and a live smoke test of register, login, save and unsave
all passing. No placeholder pages left; the old demo guest account is
gone and saving is per-user. Project complete.

**Day 6 — login/register with real auth and polish.** `POST
/api/auth/register` and `POST /api/auth/login` return a JWT (HS256,
7 days); `GET /api/auth/me` returns the logged-in user. Passwords are
hashed with bcrypt. Register with a name, email, password (6+
characters) and a role (buyer or agent); duplicate emails get a 400,
wrong passwords a 401. Set `GULFHOMES_SECRET_KEY` for a shared
deployment (see `.env.example`); local development uses a dev secret.
Login and register pages are real forms that show the API's error and
send you to Browse on success. Demo account: `demo@gulfhomes.local` /
`demo1234`. Saved properties are protected by login now: every saved
endpoint takes the JWT, saves belong to the logged-in user's id, and
one account never sees another's saves. The header shows "Hi,
\<name\>" and Logout when logged in, Login / Register links when not.
The Saved page asks logged-out visitors to login, and tapping a heart
while logged out sends you to login. The backend moves the old
`saved_properties` table from a `user_email` column to a `user_id`
foreign key on startup, so an existing local database upgrades itself.
Polish: shared `.error` box for login, register and admin forms,
button hover and disabled states, gold focus outlines, underline on
hover for text links. Backend tests: 41 passing, including 13 new auth
tests. Frontend `tsc` and `next build` both pass (11 routes).

**Day 5 — agent dashboard and admin add listing.** Agent dashboard is
real: `GET /api/agents/` lists all 3 agents and the page shows each
agent with agency, contact details, a listing count badge and every one
of their listings, each linking to its detail page, with totals for
agents, listings and for-sale value on top. Admin add listing is real:
the form at `/admin` loads cities and agents from the API, validates
the price, and creates the property through `POST /api/properties/`
(new listings are marked `is_sample=0`). After publishing it shows the
new listing with a link to its detail page and a button to add another.
The header has an Add Listing link. Backend tests: 28 passing.

**Day 4 — mortgage calculator and saved page.** The detail page of a
home for sale has a "Calculate mortgage" button that opens
`/mortgage?property=<id>`; the calculator prefills that property's
price and currency, names the property, and shows total interest and
total paid over the loan term. Opened on its own it starts from a
typical Gulf home price. The Saved page lists saved homes as full
property objects in the order saved, with the same cards as Browse;
the heart on a card unsaves it and the card leaves the list straight
away. Backend tests: 24 passing.

**Day 3 — search, detail polish and saved toggle.** `GET
/api/properties/` takes a `search` query matching title, location,
description and city name, so the home search bar and the browse search
box run against the live API together with the city, buy/rent, type,
price and bedroom filters. Properties carry `amenities` (e.g. Shared
pool, Gym, Covered parking), seeded for all 12 listings and shown as
chips on the detail page. Saving is a real toggle: `POST /api/saved/`
is idempotent (201 first save, 200 when already saved) and `DELETE
/api/saved/` unsaves (204). The heart on every card and the Save button
on the detail page use it through a shared saved-state provider. Detail
page polish: photo gallery (gradient panels labelled by room, marked as
demo placeholders until real photos exist), price per sqft, agent card
with avatar initial and tap-to-call / email links, and up to 3 similar
properties in the same city. Backend tests: 21 passing.

**Day 2 — properties from the API and seed data.** FastAPI `GET
/api/properties/` filters by `city`, `listing_type`, `property_type`,
`min_price`, `max_price` and `min_bedrooms`. Seed data expanded to 12
properties across the 5 Gulf cities (Dubai 4, Abu Dhabi 2, Riyadh 2,
Jeddah 2, Doha 2) with AED/SAR/QAR prices, and a third agent (Layla
Haddad, Pearl Gate Realty, Doha). Home, Browse and Property Detail
pages read live from the API; the hardcoded frontend sample data is
gone. Browse filters by city, buy/rent, property type, price range and
minimum bedrooms, all through API query parameters. Detail pages show
the agent's agency/phone/email and the property's reviews from the API.
Backend tests: 12 passing.

**Day 1 — project setup.** FastAPI backend with models `Property`,
`Agent`, `City`, `SavedProperty` and `Review`, health endpoint `GET
/api/health/`, CORS ready for the Next.js frontend. Next.js frontend
with the gold/charcoal theme, shared Header/Footer and 9 routes: Home,
Browse, Property Detail, Mortgage Calculator, Agent Dashboard, Saved,
Login, Register, Admin Add Listing. Sample data: 6 properties across
the 5 Gulf cities, clearly labelled "Sample data" in the UI and
`is_sample=1` in the API. Day 2 replaced the frontend sample data with
live API data and grew the seed to 12 properties.
