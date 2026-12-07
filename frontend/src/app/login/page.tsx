"use client";

/** Real login (Day 6): signs in through POST /api/auth/login, stores the
 *  JWT in the auth provider, and sends the user to Browse. */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.push("/browse");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not log in. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h1 style={{ margin: "0 0 6px" }}>Login</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Login to save homes and see them on your Saved page.
      </p>
      {error && <p className="error">{error}</p>}
      <form className="card" style={{ padding: 20 }} onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
        />
        <button
          type="submit"
          className="btn"
          style={{ width: "100%", marginTop: 20 }}
          disabled={submitting}
        >
          {submitting ? "Logging in…" : "Login"}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        No account yet? <Link href="/register">Register</Link>
      </p>
      <p style={{ marginTop: 8, fontSize: 13, color: "var(--muted)" }}>
        Just trying the site? Login with the demo account{" "}
        <strong>demo@gulfhomes.local</strong> / <strong>demo1234</strong>.
      </p>
    </div>
  );
}
