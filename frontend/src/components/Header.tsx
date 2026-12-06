import Link from "next/link";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse" },
  { href: "/mortgage", label: "Mortgage Calculator" },
  { href: "/agent", label: "Agent Dashboard" },
  { href: "/admin", label: "Add Listing" },
  { href: "/saved", label: "Saved" },
];

export default function Header() {
  return (
    <header
      style={{
        background: "var(--charcoal)",
        color: "var(--white)",
        borderBottom: "3px solid var(--gold)",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 16,
          paddingBottom: 16,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Link href="/" style={{ fontSize: 24, fontWeight: 800 }}>
          Gulf<span style={{ color: "var(--gold)" }}>Homes</span>
        </Link>
        <nav style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/login" className="btn btn-outline">
            Login
          </Link>
          <Link href="/register" className="btn">
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
