export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[A-Za-z0-9-]{1,50}$/.test(id)) return new Response("Not found", { status: 404 });

  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return new Response("Not found", { status: 404 });

  const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
  try {
    let upstream = await fetch(`${apiBase}/invoices/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "manual",
    });
    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get("location");
      if (!location) return new Response("Not found", { status: 404 });
      const base = new URL(apiBase);
      const target = new URL(location, base);
      if (target.protocol !== "https:" || ![base.hostname, "res.cloudinary.com"].includes(target.hostname)) {
        return new Response("Not found", { status: 404 });
      }
      upstream = await fetch(target, { cache: "no-store", redirect: "error" });
    }
    if (!upstream.ok) return new Response("Not found", { status: 404 });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "application/octet-stream",
        "Content-Disposition": "attachment",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Unable to retrieve invoice", { status: 502 });
  }
}
