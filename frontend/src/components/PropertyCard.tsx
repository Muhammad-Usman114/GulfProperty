import Link from "next/link";
import { formatPrice, type Property } from "@/data/properties";

export default function PropertyCard({ property }: { property: Property }) {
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
        }}
      >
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
