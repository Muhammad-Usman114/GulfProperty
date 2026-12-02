import Link from "next/link";

export default function SavedPage() {
  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <h1 style={{ margin: "0 0 6px" }}>Saved properties</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Day 1 placeholder — saving needs login first. Your saved homes will
        appear here once accounts are live.
      </p>
      <div className="card" style={{ padding: 24, textAlign: "center" }}>
        <p style={{ margin: "0 0 16px" }}>
          No saved properties yet. Browse homes and save the ones you like.
        </p>
        <Link href="/browse" className="btn">
          Browse properties
        </Link>{" "}
        <Link href="/login" className="btn btn-outline">
          Login
        </Link>
      </div>
    </div>
  );
}
