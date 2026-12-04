"use client";

import Link from "next/link";
import { formatPrice, type Property } from "@/data/properties";
import { useSaved } from "@/components/SavedProvider";

export default function PropertyCard({ property }: { property: Property }) {
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(property.id);

  return (
    <article className="card">
      <div
        style={{
          height: 150,
          background:
            "linear-gradient(135deg, var(--charcoal) 0%, #3d3a2e 55%, var(--gold) 130%)",
          display: "flex",
          alignItems: "flex-end",
          padding: 14,
          color: "var(--white)",
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={() => toggle(property.id)}
          aria-label={
            saved
              ? `Remove ${property.title} from saved`
              : `Save ${property.title}`
          }
          aria-pressed={saved}
          title={saved ? "Saved — click to remove" : "Save this property"}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.6)",
            background: saved ? "var(--gold)" : "rgba(26,26,26,0.55)",
            color: saved ? "var(--charcoal)" : "var(--white)",
            fontSize: 18,
            lineHeight: 1,
            cursor: "pointer",
            padding: 0,
          }}
        >
          {saved ? "♥" : "♡"}
        </button>
        <div>
          {property.isSample && (
            <span className="sample-badge" style={{ background: "rgba(255,255,255,0.9)" }}>
              Demo listing
            </span>
          )}
          <p style={{ margin: "8px 0 0", fontWeight: 700 }}>
            {property.location}, {property.city}
          </p>
        </div>
      </div>
      <div style={{ padding: 16 }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>
          <Link href={`/properties/${property.id}`}>{property.title}</Link>
        </h3>
        <p
          style={{
            margin: "0 0 10px",
            color: "var(--gold)",
            fontWeight: 800,
            fontSize: 18,
          }}
        >
          {formatPrice(property.price, property.currency)}
          {property.listingType === "rent" ? " / year" : ""}
        </p>
        <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: 14 }}>
          {property.bedrooms} bed · {property.bathrooms} bath ·{" "}
          {property.areaSqft.toLocaleString()} sqft · {property.propertyType}
        </p>
        <Link href={`/properties/${property.id}`} className="btn btn-outline">
          View details
        </Link>
      </div>
    </article>
  );
}
