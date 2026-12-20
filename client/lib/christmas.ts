// Christmas theme switch.
// The theme is on until 31 Dec 2026, 11:59:59 pm India time. After that the
// normal theme comes back by itself — no redeploy needed. The check runs in the
// visitor's browser (see app/layout.tsx), so it works even on cached pages.
//
// Clean-up after the season: delete this file, components/christmas/, the
// "Christmas theme" blocks in app/globals.css, the christmas images in
// public/images/hero/ (hero-bg-*-christmas.jpg), and the lines marked
// "Christmas" in app/layout.tsx, app/(storefront)/layout.tsx,
// app/(storefront)/page.tsx and components/home/HeroBanner.tsx.
export const CHRISTMAS_THEME_ENDS = "2027-01-01T00:00:00+05:30";

export const christmasThemeScript = `try{if(Date.now()<Date.parse("${CHRISTMAS_THEME_ENDS}")){document.documentElement.setAttribute("data-theme","christmas")}}catch(e){}`;

export function isChristmasThemeOn(): boolean {
  return typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "christmas";
}
