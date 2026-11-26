import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { accessGatePassed } from "./security/access-gate.js";
import { headersForNextRequest } from "./security/requestHeaders.js";

export function proxy(request: NextRequest) {
  if (!accessGatePassed(request)) {
    const denied = new NextResponse("Not Found", { status: 404 });
    denied.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
    denied.headers.set("X-Content-Type-Options", "nosniff");
    denied.headers.set("Referrer-Policy", "no-referrer");
    denied.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
    denied.headers.set("X-Frame-Options", "DENY");
    denied.headers.set("Cross-Origin-Opener-Policy", "same-origin");
    denied.headers.set("Cross-Origin-Resource-Policy", "same-origin");
    denied.headers.set("Cache-Control", "no-store");
    denied.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    denied.headers.set("Content-Security-Policy-Report-Only", "default-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'");
    return denied;
  }

  const requestHeaders = headersForNextRequest(request.headers);
  const nonce = randomBytes(18).toString("base64");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://customworks-kmr1.onrender.com https://*.onrender.com https://www.customworks.in https://res.cloudinary.com https://images.unsplash.com https://api.qrserver.com",
    "connect-src 'self' https://customworks-kmr1.onrender.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy-Report-Only", csp);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
