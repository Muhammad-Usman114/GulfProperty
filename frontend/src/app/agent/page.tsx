import Link from "next/link";
import { listProperties } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AgentDashboardPage() {
  const properties = await listProperties().catch(() => []);
  const myListings = properties.filter(
    (p) => p.agent === "Sara Al Mansouri",
  );

  return (
    <div className="container">
      <h1 style={{ margin: "0 0 6px" }}>Agent dashboard</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Day 1 placeholder — agent login, stats and listing management arrive
        in later days. Showing live API listings for Sara Al Mansouri.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <div className="card" style={{ padding: 18 }}>
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
            My listings
          </p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>
            {myListings.length}
          </p>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
            Enquiries (demo)
          </p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>0</p>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
            Saved by users (demo)
          </p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>0</p>
        </div>
      </div>

      <h2 style={{ margin: "0 0 12px" }}>My listings</h2>
      <div className="card" style={{ padding: 8 }}>
        {myListings.map((p) => (
          <div
            key={p.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: "12px 10px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <span>{p.title}</span>
            <span style={{ color: "var(--muted)" }}>
              {p.city} · {p.currency} {p.price.toLocaleString("en-US")}
            </span>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 20 }}>
        <Link href="/admin" className="btn">
          Add a new listing
        </Link>
      </p>
    </div>
  );
}
