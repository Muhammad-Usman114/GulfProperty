import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h1 style={{ margin: "0 0 6px" }}>Login</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Day 1 placeholder — real login with JWT arrives on a later day.
      </p>
      <form className="card" style={{ padding: 20 }}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" placeholder="Your password" />
        <button
          type="submit"
          className="btn"
          style={{ width: "100%", marginTop: 20 }}
        >
          Login
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        No account yet? <Link href="/register">Register</Link>
      </p>
    </div>
  );
}
