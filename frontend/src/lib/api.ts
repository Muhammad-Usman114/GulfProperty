/** Base URL of the FastAPI backend. Day 1: pages use local sample data;
 *  later days switch these helpers to live API calls. */

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function apiHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/api/health/`, { cache: "no-store" });
  if (!res.ok) throw new Error("Backend is not reachable");
  return res.json();
}
