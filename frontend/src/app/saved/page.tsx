"use client";

/** Saved properties page (Day 4, Day 6: now shows the logged-in user's
 *  own saved homes from their JWT; logged-out visitors get a login
 *  prompt instead of the old demo guest account). Lists them with the
 *  same cards as Browse. Unsaving a card removes it from this list
 *  straight away. */

import Link from "next/link";
import { useEffect, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import { SavedProvider, useSaved } from "@/components/SavedProvider";
import { useAuth } from "@/components/AuthProvider";
import { listSavedProperties } from "@/lib/api";
import type { Property } from "@/data/properties";

function SavedList() {
  const { user, token, ready: authReady } = useAuth();
  const { savedIds, ready } = useSaved();
  const [saved, setSaved] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!token) {
      setSaved([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    listSavedProperties(token)
      .then(setSaved)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token, authReady]);

  // Once the saved-state provider has loaded, it is the live source of
  // truth: unsaving a card drops it from this list immediately.
  const visible = ready ? saved.filter((p) => savedIds.has(p.id)) : saved;

  if (!authReady) {
    return (
      <div className="container">
        <h1 style={{ margin: "0 0 6px" }}>Saved properties</h1>
        <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
          Loading your saved homes…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container" style={{ maxWidth: 560 }}>
        <h1 style={{ margin: "0 0 6px" }}>Saved properties</h1>
        <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
          Your saved homes live on your account.
        </p>
        <div className="card" style={{ padding: 24, textAlign: "center" }}>
          <p style={{ margin: "0 0 16px" }}>
            Login to see the homes you saved — or create an account and
            start saving the ones you like.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <Link href="/login" className="btn">
              Login
            </Link>
            <Link href="/register" className="btn btn-outline">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
