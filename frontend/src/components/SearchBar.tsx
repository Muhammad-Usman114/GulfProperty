"use client";

/** Search bar for the home hero (Day 3). Keyword + city, straight to the
 *  browse page where the same search runs against the live API. */

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CITIES } from "@/data/properties";

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city !== "All") params.set("city", city);
    const target = `/browse${params.toString() ? `?${params.toString()}` : ""}`;
    router.push(target);
  }

  return (
    <form
      onSubmit={onSearch}
      style={{
        display: "flex",
        gap: 10,
        flexWrap: "wrap",
        marginTop: 24,
        background: "rgba(255,255,255,0.08)",
        border: "1px solid rgba(201,162,39,0.5)",
        borderRadius: 10,
        padding: 12,
      }}
    >
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search Marina, Palm Jumeirah, villa…"
        aria-label="Search properties"
        style={{ flex: "2 1 220px", margin: 0 }}
      />
      <select
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="City"
        style={{ flex: "1 1 140px", margin: 0 }}
      >
        <option value="All">All cities</option>
        {CITIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <button type="submit" className="btn" style={{ flex: "0 0 auto" }}>
        Search
      </button>
    </form>
  );
}
