"use client";

/** Saved properties page (Day 4). Lists the demo guest account's saved
 *  homes from the live API, using the same cards as Browse. Unsaving a
 *  card removes it from this list straight away. */

import Link from "next/link";
import { useEffect, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import { SavedProvider, useSaved } from "@/components/SavedProvider";
import { getDemoUserEmail, listSavedProperties } from "@/lib/api";
import type { Property } from "@/data/properties";

function SavedList() {
  const { savedIds, ready } = useSaved();
  const [saved, setSaved] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    listSavedProperties(getDemoUserEmail())
      .then(setSaved)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  // Once the saved-state provider has loaded, it is the live source of
  // truth: unsaving a card drops it from this list immediately.
  const visible = ready ? saved.filter((p) => savedIds.has(p.id)) : saved;

  return (
    <div className="container">
      <h1 style={{ margin: "0 0 6px" }}>Saved properties</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        {loading
          ? "Loading your saved homes…"
          : visible.length === 0
            ? "Homes you save while browsing will appear here."
            : `${visible.length} saved ${visible.length === 1 ? "home" : "homes"} — tap the heart on a card to remove it.`}
      </p>

      {error && (
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <p style={{ margin: "0 0 16px" }}>
            Could not load your saved properties. Check the backend is
            running and try again.
          </p>
          <Link href="/browse" className="btn">
            Browse properties
          </Link>
        </div>
      )}

      {!error && !loading && visible.length === 0 && (
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <p style={{ margin: "0 0 16px" }}>
            No saved properties yet. Browse homes and save the ones you like.
          </p>
          <Link href="/browse" className="btn">
            Browse properties
          </Link>
        </div>
      )}

      {!error && visible.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 16,
          }}
        >
          {visible.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}

      <p style={{ margin: "20px 0 0", fontSize: 13, color: "var(--muted)" }}>
        Saving uses a demo guest account until login arrives.
      </p>
    </div>
  );
}

export default function SavedPage() {
  return (
    <SavedProvider>
      <SavedList />
    </SavedProvider>
  );
}
