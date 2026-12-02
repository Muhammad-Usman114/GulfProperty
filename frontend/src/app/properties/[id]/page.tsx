import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, SAMPLE_PROPERTIES } from "@/data/properties";

export default function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = SAMPLE_PROPERTIES.find((p) => p.id === Number(params.id));
  if (!property) notFound();

  return (
    <div className="container">
      <p style={{ margin: "0 0 16px" }}>
        <Link href="/browse">← Back to browse</Link>
      </p>
      <div
        style={{
          height: 220,
          borderRadius: 12,
          background:
            "linear-gradient(135deg, var(--charcoal) 0%, #3d3a2e 55%, var(--gold) 130%)",
          display: "flex",
          alignItems: "flex-end",
          padding: 20,
          color: "var(--white)",
          marginBottom: 24,
        }}
      >
        <div>
          <span
            className="sample-badge"
            style={{ background: "rgba(255,255,255,0.9)" }}
          >
            Sample data
          </span>
          <h1 style={{ margin: "8px 0 0", fontSize: 30 }}>{property.title}</h1>
          <p style={{ margin: "6px 0 0" }}>
            {property.location}, {property.city}, {property.country}
          </p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 20,
          alignItems: "start",
        }}
      >
        <div className="card" style={{ padding: 20 }}>
          <p
            style={{
              margin: "0 0 12px",
              color: "var(--gold)",
              fontWeight: 800,
              fontSize: 24,
            }}
          >
            {formatPrice(property.price, property.currency)}
            {property.listingType === "rent" ? " / year" : ""}
          </p>
          <p style={{ margin: "0 0 16px" }}>
            {property.bedrooms} bed · {property.bathrooms} bath ·{" "}
            {property.areaSqft.toLocaleString()} sqft · {property.propertyType}{" "}
            · For {property.listingType === "sale" ? "sale" : "rent"}
          </p>
          <h2 style={{ fontSize: 18 }}>About this property</h2>
          <p style={{ color: "var(--muted)" }}>{property.description}</p>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>Listed by</h2>
          <p style={{ margin: "0 0 4px", fontWeight: 700 }}>
            {property.agent}
          </p>
          <p style={{ margin: "0 0 16px", color: "var(--muted)" }}>
            GulfHomes agent
          </p>
          <Link href="/saved" className="btn" style={{ width: "100%", textAlign: "center" }}>
            Save this property
          </Link>
          <p style={{ margin: "12px 0 0", fontSize: 13, color: "var(--muted)" }}>
            Saving and contacting the agent arrive in later days.
          </p>
        </div>
      </div>
    </div>
  );
}
