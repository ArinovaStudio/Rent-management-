import { NETWORK_ERROR } from "./api-error";

export async function authFetch(url: string, init?: RequestInit) {
  try {
    let res = await fetch(url, init);
    if (res.status === 401 && (await fetch("/api/auth/refresh", { method: "POST" })).ok) {
      res = await fetch(url, init);
    }
    return res;
  } catch {
    return new Response(JSON.stringify({ error: NETWORK_ERROR }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}
