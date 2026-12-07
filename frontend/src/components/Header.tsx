"use client";

/** Site header (Day 6): shows the logged-in user's name and a Logout
 *  button when there is a session, and Login / Register links otherwise. */

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse" },
  { href: "/mortgage", label: "Mortgage Calculator" },
  { href: "/agent", label: "Agent Dashboard" },
  { href: "/admin", label: "Add Listing" },
  { href: "/saved", label: "Saved" },
];

export default function Header() {
  const { user, ready, logout } = useAuth();
  const firstName = user?.name.split(" ")[0] ?? "";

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
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            minHeight: 38,
          }}
        >
          {!ready ? null : user ? (
            <>
              <span style={{ color: "#cfc8b8", fontSize: 14 }}>
                Hi, <strong style={{ color: "var(--white)" }}>{firstName}</strong>
              </span>
              <button
                type="button"
                className="btn btn-outline"
                onClick={logout}
                style={{ padding: "8px 16px" }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-outline">
                Login
              </Link>
              <Link href="/register" className="btn">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
