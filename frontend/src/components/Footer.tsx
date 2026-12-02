import Link from "next/link";

export default function Footer() {
  return (
    <footer
      style={{
        background: "var(--charcoal)",
        color: "#cfc8b8",
        borderTop: "3px solid var(--gold)",
        padding: "28px 0",
      }}
    >
      <div className="container">
        <p style={{ margin: "0 0 8px", fontWeight: 700, color: "var(--white)" }}>
          Gulf<span style={{ color: "var(--gold)" }}>Homes</span>
        </p>
        <p style={{ margin: "0 0 12px" }}>
          Find your home across the Gulf — Dubai, Abu Dhabi, Riyadh, Jeddah
          and Doha. Prices in AED and SAR.
        </p>
        <p style={{ margin: 0, fontSize: 13 }}>
          <Link href="/browse">Browse properties</Link>
          {" · "}
          <Link href="/mortgage">Mortgage calculator</Link>
          {" · "}
          <Link href="/admin">List a property</Link>
        </p>
      </div>
    </footer>
  );
}
