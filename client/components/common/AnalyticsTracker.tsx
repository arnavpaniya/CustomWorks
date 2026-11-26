"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function TrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const visitorIdRef = useRef<string | null>(null);

  useEffect(() => {
    let visitorId = localStorage.getItem("cw_visitor_id");
    if (!visitorId) {
      visitorId = `vis_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem("cw_visitor_id", visitorId);
    }
    visitorIdRef.current = visitorId;
  }, []);

  useEffect(() => {
    if (!visitorIdRef.current) {
      // fallback in case visitorIdRef.current wasn't set yet (initial render)
      const visitorId = localStorage.getItem("cw_visitor_id");
      if (visitorId) {
        visitorIdRef.current = visitorId;
      } else {
        return;
      }
    }

    const trackPageView = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
      const referrer = typeof document !== "undefined" ? document.referrer || "" : "";
      const payload = JSON.stringify({
        visitorId: visitorIdRef.current,
        page: pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : ""),
        referrer,
      });

      // Prefer navigator.sendBeacon when available to avoid blocking thread or throwing uncaught fetch errors
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        try {
          const blob = new Blob([payload], { type: "application/json" });
          const sent = navigator.sendBeacon(`${apiUrl}/analytics/track`, blob);
          if (sent) return;
        } catch {
          // Fall through to fetch
        }
      }

      try {
        await fetch(`${apiUrl}/analytics/track`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: payload,
          keepalive: true,
        });
      } catch {
        // Analytics failures (e.g. backend sleeping or offline) are non-critical and should not trigger runtime console errors
      }
    };

    trackPageView();
  }, [pathname, searchParams]);

  return null;
}

export default function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}
