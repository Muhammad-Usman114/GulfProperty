import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h1 style={{ margin: "0 0 6px" }}>Register</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Day 1 placeholder — real registration with JWT arrives on a later
        day.
      </p>
      <form className="card" style={{ padding: 20 }}>
        <label htmlFor="name">Full name</label>
        <input id="name" type="text" placeholder="Your full name" />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" placeholder="Choose a password" />
        <label htmlFor="role">I am</label>
        <select id="role">
          <option value="buyer">Looking for a home</option>
          <option value="agent">An agent</option>
        </select>
        <button
          type="submit"
          className="btn"
          style={{ width: "100%", marginTop: 20 }}
        >
          Create account
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </div>
  );
}
