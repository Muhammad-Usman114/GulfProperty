import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice } from "@/data/properties";
import { getProperty, listReviews } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await getProperty(Number(params.id)).catch(() => null);
  if (!property) notFound();
  const reviews = await listReviews(property.id).catch(() => []);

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
          {property.isSample && (
            <span
              className="sample-badge"
              style={{ background: "rgba(255,255,255,0.9)" }}
            >
              Demo listing
            </span>
          )}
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

          <h2 style={{ fontSize: 18, marginTop: 24 }}>
            Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>
              No reviews yet for this property.
            </p>
          ) : (
            reviews.map((review) => (
              <div
                key={review.id}
                style={{
                  borderTop: "1px solid var(--border)",
                  padding: "12px 0",
                }}
              >
                <p style={{ margin: "0 0 4px", fontWeight: 700 }}>
                  {review.author_name} · {"★".repeat(review.rating)}
                </p>
                <p style={{ margin: 0, color: "var(--muted)" }}>
                  {review.comment}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>Listed by</h2>
          <p style={{ margin: "0 0 4px", fontWeight: 700 }}>
            {property.agent}
          </p>
          {property.agentAgency && (
            <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
              {property.agentAgency}
            </p>
          )}
          {property.agentPhone && (
            <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
              {property.agentPhone}
            </p>
          )}
          {property.agentEmail && (
            <p style={{ margin: "0 0 16px", color: "var(--muted)" }}>
              {property.agentEmail}
            </p>
          )}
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
