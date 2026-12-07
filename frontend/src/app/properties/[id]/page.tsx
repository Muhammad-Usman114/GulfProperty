import Link from "next/link";
import { notFound } from "next/navigation";
import PropertyCard from "@/components/PropertyCard";
import SaveButton from "@/components/SaveButton";
import { SavedProvider } from "@/components/SavedProvider";
import { formatPrice } from "@/data/properties";
import { getProperty, listProperties, listReviews } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Gallery tiles. No real listing photos exist yet, so the gallery uses
 *  gold/charcoal gradient panels labelled by room, marked as demo. */
const GALLERY_TILES = [
  {
    label: "Exterior",
    background:
      "linear-gradient(135deg, var(--charcoal) 0%, #3d3a2e 55%, var(--gold) 130%)",
  },
  {
    label: "Living area",
    background:
      "linear-gradient(135deg, #3d3a2e 0%, var(--gold) 120%, #6b5a1e 140%)",
  },
  {
    label: "Bedroom",
    background:
      "linear-gradient(135deg, var(--charcoal) 0%, #4a4436 60%, var(--gold-light) 160%)",
  },
  {
    label: "Kitchen & bath",
    background:
      "linear-gradient(135deg, #2b2b2b 0%, var(--charcoal) 50%, var(--gold) 150%)",
  },
];

export default async function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await getProperty(Number(params.id)).catch(() => null);
  if (!property) notFound();
  const reviews = await listReviews(property.id).catch(() => []);
  const similar = await listProperties({ city: property.city })
    .then((list) => list.filter((p) => p.id !== property.id).slice(0, 3))
    .catch(() => []);
  const pricePerSqft =
    property.areaSqft > 0
      ? Math.round(property.price / property.areaSqft)
      : null;

  return (
    <div className="container">
      <p style={{ margin: "0 0 16px" }}>
        <Link href="/browse">← Back to browse</Link>
      </p>

      {/* Gallery */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr",
          gap: 8,
          marginBottom: 8,
        }}
      >
        {GALLERY_TILES.map((tile, index) => (
          <div
            key={tile.label}
            style={{
              height: index === 0 ? 280 : 136,
              gridRow: index === 0 ? "span 2" : undefined,
              borderRadius: 12,
              background: tile.background,
              display: "flex",
              alignItems: "flex-end",
              padding: 16,
              color: "var(--white)",
            }}
          >
            {index === 0 ? (
              <div>
                {property.isSample && (
                  <span
                    className="sample-badge"
                    style={{ background: "rgba(255,255,255,0.9)" }}
                  >
                    Demo listing
                  </span>
                )}
                <p style={{ margin: "8px 0 0", fontWeight: 700 }}>
                  {tile.label}
                </p>
              </div>
            ) : (
              <p style={{ margin: 0, fontWeight: 700 }}>{tile.label}</p>
            )}
          </div>
        ))}
      </div>
      <p
        style={{
          margin: "0 0 24px",
          fontSize: 13,
          color: "var(--muted)",
        }}
      >
        Demo photos — gradient placeholders until real listing photos are
        added.
      </p>

      <h1 style={{ margin: "0 0 6px", fontSize: 30 }}>{property.title}</h1>
      <p style={{ margin: "0 0 24px", color: "var(--muted)" }}>
        {property.location}, {property.city}, {property.country}
      </p>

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
              margin: "0 0 4px",
              color: "var(--gold)",
              fontWeight: 800,
              fontSize: 24,
            }}
          >
            {formatPrice(property.price, property.currency)}
            {property.listingType === "rent" ? " / year" : ""}
          </p>
          {pricePerSqft !== null && (
            <p style={{ margin: "0 0 16px", color: "var(--muted)", fontSize: 14 }}>
              {property.currency} {pricePerSqft.toLocaleString()} per sqft
            </p>
          )}
          <p style={{ margin: "0 0 16px" }}>
            {property.bedrooms} bed · {property.bathrooms} bath ·{" "}
            {property.areaSqft.toLocaleString()} sqft · {property.propertyType}{" "}
            · For {property.listingType === "sale" ? "sale" : "rent"}
          </p>

          <h2 style={{ fontSize: 18 }}>About this property</h2>
          <p style={{ color: "var(--muted)" }}>{property.description}</p>

          {property.amenities.length > 0 && (
            <>
              <h2 style={{ fontSize: 18, marginTop: 24 }}>Amenities</h2>
              <div
                style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
              >
                {property.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    style={{
                      background: "var(--sand)",
                      border: "1px solid var(--border)",
                      borderRadius: 999,
                      padding: "6px 14px",
                      fontSize: 14,
                    }}
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </>
          )}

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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <span
              aria-hidden
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "var(--charcoal)",
                color: "var(--gold)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              {property.agent.charAt(0)}
            </span>
            <div>
              <p style={{ margin: "0 0 2px", fontWeight: 700 }}>
                {property.agent}
              </p>
              {property.agentAgency && (
                <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
                  {property.agentAgency}
                </p>
              )}
            </div>
          </div>
          {property.agentPhone && (
            <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
              <a href={`tel:${property.agentPhone.replace(/\s/g, "")}`}>
                {property.agentPhone}
              </a>
            </p>
          )}
          {property.agentEmail && (
            <p style={{ margin: "0 0 16px", color: "var(--muted)" }}>
              <a href={`mailto:${property.agentEmail}`}>
                {property.agentEmail}
              </a>
            </p>
          )}
          <SavedProvider>
            <SaveButton propertyId={property.id} />
          </SavedProvider>
          {property.listingType === "sale" && (
            <Link
              href={`/mortgage?property=${property.id}`}
              className="btn btn-outline"
              style={{
                width: "100%",
                textAlign: "center",
                marginTop: 10,
                boxSizing: "border-box",
              }}
            >
              Calculate mortgage for this home
            </Link>
          )}
          {property.agentEmail && (
            <Link
              href={`mailto:${property.agentEmail}?subject=${encodeURIComponent(
                `About ${property.title}`,
              )}`}
              className="btn btn-outline"
              style={{
                width: "100%",
                textAlign: "center",
                marginTop: 10,
                boxSizing: "border-box",
              }}
            >
              Contact agent
            </Link>
          )}
          <p style={{ margin: "12px 0 0", fontSize: 13, color: "var(--muted)" }}>
            Login to save this property and find it on your Saved page.
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <>
          <h2 style={{ margin: "36px 0 6px" }}>
            Similar properties in {property.city}
          </h2>
          <p style={{ margin: "0 0 16px", color: "var(--muted)" }}>
            More homes in the same city.
          </p>
          <SavedProvider>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: 16,
              }}
            >
              {similar.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </SavedProvider>
        </>
      )}
    </div>
  );
}
