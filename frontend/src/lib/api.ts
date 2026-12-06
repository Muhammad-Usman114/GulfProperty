/** FastAPI backend client. Day 2: list and detail pages read live data
 *  from the API instead of the Day 1 hardcoded sample data. */

import type { Property } from "@/data/properties";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ApiCity = {
  id: number;
  name: string;
  country: string;
  currency: string;
};

export type ApiAgent = {
  id: number;
  name: string;
  agency: string;
  phone: string;
  email: string;
};

export type ApiProperty = {
  id: number;
  title: string;
  description: string;
  property_type: string;
  listing_type: "sale" | "rent";
  price: number;
  currency: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  location: string;
  amenities: string[];
  city: ApiCity;
  agent: ApiAgent | null;
  is_sample: number;
};

export type ApiReview = {
  id: number;
  author_name: string;
  rating: number;
  comment: string;
  property_id: number;
};

export type PropertyFilters = {
  city?: string;
  listingType?: string;
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  /** Free-text search across title, location, description and city. */
  search?: string;
};

/** Map the API shape (snake_case, nested city/agent) to the UI shape. */
export function toProperty(p: ApiProperty): Property {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    propertyType: p.property_type,
    listingType: p.listing_type,
    price: p.price,
    currency: p.currency,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    areaSqft: p.area_sqft,
    location: p.location,
    amenities: p.amenities ?? [],
    city: p.city.name,
    country: p.city.country,
    agent: p.agent?.name ?? "GulfHomes",
    agentAgency: p.agent?.agency ?? "",
    agentPhone: p.agent?.phone ?? "",
    agentEmail: p.agent?.email ?? "",
    isSample: p.is_sample === 1,
  };
}

export async function apiHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/api/health/`, { cache: "no-store" });
  if (!res.ok) throw new Error("Backend is not reachable");
  return res.json();
}

export async function listProperties(
  filters: PropertyFilters = {},
): Promise<Property[]> {
  const params = new URLSearchParams();
  if (filters.city) params.set("city", filters.city);
  if (filters.listingType) params.set("listing_type", filters.listingType);
  if (filters.propertyType) params.set("property_type", filters.propertyType);
  if (filters.minPrice !== undefined)
    params.set("min_price", String(filters.minPrice));
  if (filters.maxPrice !== undefined)
    params.set("max_price", String(filters.maxPrice));
  if (filters.minBedrooms !== undefined)
    params.set("min_bedrooms", String(filters.minBedrooms));
  if (filters.search) params.set("search", filters.search);
  const query = params.toString();
  const res = await fetch(
    `${API_BASE}/api/properties/${query ? `?${query}` : ""}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Could not load properties from the API");
  const data: ApiProperty[] = await res.json();
  return data.map(toProperty);
}

export async function getProperty(id: number): Promise<Property | null> {
  const res = await fetch(`${API_BASE}/api/properties/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Could not load property from the API");
  const data: ApiProperty = await res.json();
  return toProperty(data);
}

export async function listAgents(): Promise<ApiAgent[]> {
  const res = await fetch(`${API_BASE}/api/agents/`, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not load agents from the API");
  return res.json();
}

export type PropertyCreateInput = {
  title: string;
  description: string;
  property_type: string;
  listing_type: "sale" | "rent";
  price: number;
  currency: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  location: string;
  amenities: string[];
  city_id: number;
  agent_id: number | null;
};

/** Create a listing through POST /api/properties/ (Day 5, admin page). */
export async function createProperty(
  input: PropertyCreateInput,
): Promise<Property> {
  const res = await fetch(`${API_BASE}/api/properties/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => null);
    throw new Error(
      detail?.detail ?? `Could not create the listing (${res.status})`,
    );
  }
  const data: ApiProperty = await res.json();
  return toProperty(data);
}

export async function listCities(): Promise<ApiCity[]> {
  const res = await fetch(`${API_BASE}/api/cities/`, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not load cities from the API");
  return res.json();
}

export async function listReviews(propertyId: number): Promise<ApiReview[]> {
  const res = await fetch(
    `${API_BASE}/api/properties/${propertyId}/reviews`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Could not load reviews from the API");
  return res.json();
}

/** Saved properties (Day 3). No login yet, so saves belong to a demo guest
 *  account kept in localStorage; real accounts arrive with auth. */
const DEMO_EMAIL_KEY = "gulfhomes-demo-email";
const DEMO_EMAIL = "guest@gulfhomes.local";

export function getDemoUserEmail(): string {
  if (typeof window === "undefined") return DEMO_EMAIL;
  const stored = window.localStorage.getItem(DEMO_EMAIL_KEY);
  if (stored) return stored;
  window.localStorage.setItem(DEMO_EMAIL_KEY, DEMO_EMAIL);
  return DEMO_EMAIL;
}

export async function listSavedProperties(
  userEmail: string,
): Promise<Property[]> {
  const res = await fetch(
    `${API_BASE}/api/saved/properties?user_email=${encodeURIComponent(userEmail)}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Could not load saved properties");
  const data: ApiProperty[] = await res.json();
  return data.map(toProperty);
}

export async function listSavedIds(userEmail: string): Promise<number[]> {
  const res = await fetch(
    `${API_BASE}/api/saved/?user_email=${encodeURIComponent(userEmail)}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Could not load saved properties");
  const data: { property_id: number }[] = await res.json();
  return data.map((row) => row.property_id);
}

export async function saveProperty(
  userEmail: string,
  propertyId: number,
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/saved/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_email: userEmail, property_id: propertyId }),
  });
  if (!res.ok) throw new Error("Could not save this property");
}

export async function unsaveProperty(
  userEmail: string,
  propertyId: number,
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/api/saved/?user_email=${encodeURIComponent(userEmail)}&property_id=${propertyId}`,
    { method: "DELETE" },
  );
  if (!res.ok && res.status !== 404)
    throw new Error("Could not remove this saved property");
}
