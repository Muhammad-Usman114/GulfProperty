"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import PropertyCard from "@/components/PropertyCard";
import { CITIES, SAMPLE_PROPERTIES } from "@/data/properties";

function BrowseContent() {
  const searchParams = useSearchParams();
  const initialCity = searchParams.get("city") ?? "All";
  const [city, setCity] = useState(initialCity);
  const [listingType, setListingType] = useState("all");
  const [minBeds, setMinBeds] = useState(0);

  const filtered = useMemo(() => {
    return SAMPLE_PROPERTIES.filter((p) => {
      if (city !== "All" && p.city !== city) return false;
      if (listingType !== "all" && p.listingType !== listingType) return false;
      if (p.bedrooms < minBeds) return false;
      return true;
    });
  }, [city, listingType, minBeds]);

  return (
    <div className="container">
      <h1 style={{ margin: "0 0 6px" }}>Browse properties</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        <span className="sample-badge">Sample data</span> 6 demo listings
        across 5 Gulf cities.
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
        <div style={{ minWidth: 180 }}>
          <label htmlFor="city">City</label>
          <select
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="All">All cities</option>
            {CITIES.map((c) => (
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

      {filtered.length === 0 ? (
        <p>No properties match these filters yet.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 16,
          }}
        >
          {filtered.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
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
