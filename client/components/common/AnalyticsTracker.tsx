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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
      const referrer = document.referrer || "";

      try {
        await fetch(`${apiUrl}/analytics/track`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            visitorId: visitorIdRef.current,
            page: pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : ""),
            referrer,
          }),
        });
      } catch (err) {
        console.error("Failed to log page view:", err);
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
