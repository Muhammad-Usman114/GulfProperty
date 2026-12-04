"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PropertyCard from "@/components/PropertyCard";
import { SavedProvider } from "@/components/SavedProvider";
import { CITIES, type Property } from "@/data/properties";
import { listCities, listProperties } from "@/lib/api";

const PROPERTY_TYPES = ["Apartment", "Villa", "Townhouse", "Penthouse"];

function BrowseContent() {
  const searchParams = useSearchParams();
  const initialCity = searchParams.get("city") ?? "All";
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [city, setCity] = useState(initialCity);
  const [listingType, setListingType] = useState("all");
  const [propertyType, setPropertyType] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minBeds, setMinBeds] = useState(0);
  const [cities, setCities] = useState<string[]>(CITIES);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listCities()
      .then((list) => setCities(list.map((c) => c.name)))
      .catch(() => setCities(CITIES));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    listProperties({
      city: city === "All" ? undefined : city,
      listingType: listingType === "all" ? undefined : listingType,
      propertyType: propertyType === "all" ? undefined : propertyType,
      minPrice: minPrice === "" ? undefined : Number(minPrice),
      maxPrice: maxPrice === "" ? undefined : Number(maxPrice),
      minBedrooms: minBeds === 0 ? undefined : minBeds,
      search: query.trim() === "" ? undefined : query.trim(),
    })
      .then((list) => {
        setProperties(list);
        setLoading(false);
      })
      .catch(() => {
        setError(
          "Could not load properties from the API. Make sure the backend is running on http://localhost:8000.",
        );
        setLoading(false);
      });
  }, [city, listingType, propertyType, minPrice, maxPrice, minBeds, query]);

  return (
    <div className="container">
      <h1 style={{ margin: "0 0 6px" }}>Browse properties</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        {loading
          ? "Loading listings from the API…"
          : `${properties.length} listing${properties.length === 1 ? "" : "s"} matching your search.`}
      </p>

      <div
        className="card"
        style={{
          padding: 16,
          marginBottom: 24,
          display: "flex",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: "1 1 240px" }}>
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="search"
            placeholder="Search Marina, villa, Downtown…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ minWidth: 180 }}>
          <label htmlFor="city">City</label>
          <select
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="All">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div style={{ minWidth: 140 }}>
          <label htmlFor="type">Buy or rent</label>
          <select
            id="type"
            value={listingType}
            onChange={(e) => setListingType(e.target.value)}
          >
            <option value="all">Buy or rent</option>
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </div>
        <div style={{ minWidth: 160 }}>
          <label htmlFor="property-type">Property type</label>
          <select
            id="property-type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
          >
            <option value="all">All types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div style={{ minWidth: 130 }}>
          <label htmlFor="min-price">Min. price</label>
          <input
            id="min-price"
            type="number"
            min={0}
            placeholder="Any"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>
        <div style={{ minWidth: 130 }}>
          <label htmlFor="max-price">Max. price</label>
          <input
            id="max-price"
            type="number"
            min={0}
            placeholder="Any"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
        <div style={{ minWidth: 140 }}>
          <label htmlFor="beds">Min. bedrooms</label>
          <select
            id="beds"
            value={minBeds}
            onChange={(e) => setMinBeds(Number(e.target.value))}
          >
            <option value={0}>Any</option>
            <option value={1}>1+</option>
            <option value={2}>2+</option>
            <option value={3}>3+</option>
            <option value={4}>4+</option>
          </select>
        </div>
      </div>
      <p style={{ margin: "-8px 0 24px", fontSize: 13, color: "var(--muted)" }}>
        Price is in the listing currency (AED, SAR or QAR).
      </p>

      {error ? (
        <p>{error}</p>
      ) : loading ? (
        <p>Loading properties…</p>
      ) : properties.length === 0 ? (
        <p>No properties match these filters yet.</p>
      ) : (
        <SavedProvider>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 16,
            }}
          >
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </SavedProvider>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="container">Loading properties…</div>}>
      <BrowseContent />
    </Suspense>
  );
}
