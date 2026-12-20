import Holly from "./Holly";

// Greeting strip shown above the header while the Christmas theme is on.
// It is always in the page but hidden by CSS (.cw-xmas-only) outside the
// season, so it never makes the page jump when it appears or disappears.
export default function ChristmasBanner() {
  return (
    <div className="cw-xmas-only cw-xmas-banner" role="note" aria-label="Merry Christmas and a happy new year from CustomWorks">
      <div className="cw-xmas-banner-inner">
        <Holly className="cw-xmas-banner-holly" />
        <p className="cw-xmas-banner-text">
          <span className="cw-xmas-banner-title">Merry Christmas</span>
          <span className="cw-xmas-banner-dot" aria-hidden="true" />
          <span className="cw-xmas-banner-sub">&amp; a happy new year<span className="cw-xmas-banner-from"> from CustomWorks</span></span>
        </p>
        <Holly className="cw-xmas-banner-holly cw-xmas-banner-holly-flip" />
      </div>
    </div>
  );
}
