import Link from "next/link";
import PropertyCard from "@/components/PropertyCard";
import { SavedProvider } from "@/components/SavedProvider";
import SearchBar from "@/components/SearchBar";
import { CITIES } from "@/data/properties";
import { listProperties } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const properties = await listProperties().catch(() => null);

  return (
    <div className="container">
      <section
        style={{
          background: "var(--charcoal)",
          color: "var(--white)",
          borderRadius: 12,
          padding: "48px 32px",
          marginBottom: 32,
          borderBottom: "4px solid var(--gold)",
        }}
      >
        <h1 style={{ margin: "0 0 12px", fontSize: 38 }}>
          Find your home across the Gulf
        </h1>
        <p style={{ margin: "0 0 24px", color: "#cfc8b8", fontSize: 18 }}>
          Apartments and villas in Dubai, Abu Dhabi, Riyadh, Jeddah and Doha.
          Prices in AED and SAR.
        </p>
        <Link href="/browse" className="btn">
          Browse properties
        </Link>{" "}
        <Link href="/mortgage" className="btn btn-outline">
          Mortgage calculator
        </Link>
        <SearchBar />
      </section>

      <h2 style={{ margin: "0 0 6px" }}>Explore by city</h2>
      <p style={{ margin: "0 0 16px", color: "var(--muted)" }}>
        Five Gulf cities, one search.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 12,
          marginBottom: 36,
        }}
      >
        {CITIES.map((city) => (
          <Link
            key={city}
            href={`/browse?city=${encodeURIComponent(city)}`}
            className="card"
            style={{
              padding: "18px 14px",
              textAlign: "center",
              fontWeight: 700,
            }}
          >
            {city}
          </Link>
        ))}
      </div>

      <h2 style={{ margin: "0 0 6px" }}>Featured properties</h2>
      <p style={{ margin: "0 0 16px", color: "var(--muted)" }}>
        Live listings from the GulfHomes API.
      </p>
      {properties === null ? (
        <p>
          Listings could not be loaded — make sure the backend is running on
          http://localhost:8000, then refresh.
        </p>
      ) : (
        <SavedProvider>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 16,
            }}
          >
            {properties.slice(0, 6).map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </SavedProvider>
      )}
    </div>
  );
}
