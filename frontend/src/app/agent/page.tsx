import Link from "next/link";
import { listAgents, listProperties } from "@/lib/api";
import { formatPrice } from "@/data/properties";

export const dynamic = "force-dynamic";

/** Real agent dashboard (Day 5): every agent from the live API, each with
 *  their own listings and a count, linking through to the detail pages. */
export default async function AgentDashboardPage() {
  const [agents, properties] = await Promise.all([
    listAgents().catch(() => []),
    listProperties().catch(() => []),
  ]);

  const byAgent = new Map<string, typeof properties>();
  for (const p of properties) {
    const list = byAgent.get(p.agent) ?? [];
    list.push(p);
    byAgent.set(p.agent, list);
  }

  const totalListings = properties.length;
  const totalValue = properties
    .filter((p) => p.listingType === "sale")
    .reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="container">
      <h1 style={{ margin: "0 0 6px" }}>Agent dashboard</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Every agent on GulfHomes, live from the API, with their listings.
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
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>Agents</p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>
            {agents.length}
          </p>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
            Total listings
          </p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>
            {totalListings}
          </p>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <p style={{ margin: "0 0 4px", color: "var(--muted)" }}>
            For-sale value (AED)
          </p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>
            {totalValue.toLocaleString("en-US")}
          </p>
        </div>
      </div>

      {agents.length === 0 && (
        <p style={{ color: "var(--muted)" }}>
          No agents found. Is the backend running?
        </p>
      )}

      {agents.map((agent) => {
        const listings = byAgent.get(agent.name) ?? [];
        return (
          <section key={agent.id} style={{ marginBottom: 28 }}>
            <div
              className="card"
              style={{
                padding: "16px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "var(--charcoal)",
                    color: "var(--gold)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {agent.name.charAt(0)}
                </span>
                <div>
                  <h2 style={{ margin: "0 0 2px", fontSize: 20 }}>
                    {agent.name}
                  </h2>
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
                    {agent.agency}
                    {agent.phone ? ` · ${agent.phone}` : ""}
                    {agent.email ? ` · ${agent.email}` : ""}
                  </p>
                </div>
              </div>
              <span
                style={{
                  background: "var(--gold)",
                  color: "var(--charcoal)",
                  borderRadius: 999,
                  padding: "4px 14px",
                  fontWeight: 700,
                  fontSize: 14,
                  whiteSpace: "nowrap",
                }}
              >
                {listings.length}{" "}
                {listings.length === 1 ? "listing" : "listings"}
              </span>
            </div>

            {listings.length > 0 ? (
              <div className="card" style={{ padding: 8, marginTop: 8 }}>
                {listings.map((p) => (
                  <Link
                    key={p.id}
                    href={`/properties/${p.id}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "12px 10px",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    <span>
                      {p.title}
                      <span
                        style={{
                          display: "block",
                          color: "var(--muted)",
                          fontSize: 13,
                        }}
                      >
                        {p.city} · {p.location} · {p.bedrooms} bed ·{" "}
                        {p.propertyType} ·{" "}
                        {p.listingType === "sale" ? "For sale" : "For rent"}
                      </span>
                    </span>
                    <span
                      style={{
                        color: "var(--muted)",
                        whiteSpace: "nowrap",
                        fontWeight: 600,
                      }}
                    >
                      {formatPrice(p.price, p.currency)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p
                style={{
                  margin: "8px 0 0",
                  padding: "12px 18px",
                  color: "var(--muted)",
                }}
              >
                No listings yet.
              </p>
            )}
          </section>
        );
      })}

      <p style={{ marginTop: 20 }}>
        <Link href="/admin" className="btn">
          Add a new listing
        </Link>
      </p>
    </div>
  );
}
