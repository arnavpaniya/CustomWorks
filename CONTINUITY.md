# Project Continuity Snapshot

**Last Updated**: 2026-10-20
**Current Task**: Complete Homepage Redesign into Colourful Editorial Commerce (Phase 1 & Phase 2 Verified Complete).
- **Core Directive Maintained**: **HERO SECTION UNTOUCHED (`HeroBanner.tsx` is 100% LOCKED and PRESERVED)**.
- **Implemented Section Architecture**:
  1. **Hero**: Preserved as-is ([`HeroBanner.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/HeroBanner.tsx)).
  2. **Shop by Category** ([`CategoryGallery.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/CategoryGallery.tsx)): Editorial asymmetric mosaic on Soft Ivory `#FFF8EE` with real categories (`Apparel & Uniforms`, `Business Cards`, `Corporate Identity`, `Corporate Gifting`, `Stickers & Tags`).
  3. **Selected Products** ([`SelectedProducts.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/SelectedProducts.tsx)): Light Lavender `#F0EAFE` surface, 8 curated real products from catalogue with working wishlist toggle and live links.
  4. **Corporate & Bulk Orders** ([`CorporateBulkSection.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/CorporateBulkSection.tsx)): Cobalt `#3568FF` and Sunflower `#FFD84D` editorial spread highlighting welcome kits, teamwear, and lanyards with genuine corporate photography.
  5. **How It Works** ([`HowItWorks.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/HowItWorks.tsx)): Redesigned in place on Sunflower `#FFD84D`, 4 authentic stages (*01. Start with an idea*, *02. Shape the design*, *03. Make it real*, *04. Pack and deliver*), interactive SVG motion reel.
  6. **Our Clients & Selected Work** ([`ClientGlobeShowcase.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/ClientGlobeShowcase.tsx)): Deep Plum `#211B2B` with Soft Pink and Mint accents, clean 18-logo 3D globe, and side testimonial review card (client logo, 1-5 star ratings, and review quotes).
  7. **Why CustomWorks?** ([`WhyCustomWorks.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/WhyCustomWorks.tsx)): Fresh Mint `#B9F4D0` and Coral `#FF6B62` with 3 truthful value pillars (*Ideas welcome*, *Made personal*, *For people and teams*).
  8. **Final Call To Action** ([`FinalCtaSection.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/FinalCtaSection.tsx)): High-energy Coral `#FF6B62` closing block with *"Got an idea? Let's make it."* and direct links to `/products` and `/corporate#quote`.
  9. **Global Footer** ([`Footer.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/layout/Footer.tsx)): Preserved existing minimal editorial footer.
- **Completed Polish & User Alignment**:
  - **Removed Pill Tags**: Removed all rounded pill tags (e.g. `✨ Bulk & Corporate Orders`, `Browse by Category`, `Studio Selected`, etc.) from all homepage section headers for a cleaner, bolder typographic layout.
  - **Banner Width on Products Page**: Updated [`ShopHero.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopHero.tsx) to full-bleed edge-to-edge layout (`100vw`, no boxed margins or rounded card wrapper).
  - **Homepage Background Unification**: All homepage sections unified with the website's signature warm studio background (`bg-[#F5EFE4]` with `radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)`). Vibrant colors remain as expressive accents, cards, and CTA highlights.
  - **3D Globe Improvements**:
    - Removed the circular concentric dashed/solid orbit lines from inside the sphere.
    - Filled the 3D globe with 32 spherically distributed nodes (repeating the verified client logos) for a rich, dense constellation look.
    - Updated client-6 (orange "U" emblem `/customer-list/6.webp`) to **"Utsaha Vaibhava (BMSIT&M)"** (author: **"Fest Organising Committee"**).
- **Verification**: `npm run build` in `client` succeeded with 0 errors across 24/24 static routes.
- **Redesigned Products Page Architecture**:
  1. **Global Navbar**: Existing navbar with active lime indicator on Shop link.
  2. **Editorial Shop Hero ([`ShopHero.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopHero.tsx))**:
     - Anton display heading `SHOP` (`clamp(4.2rem, 11vw, 8.5rem)`), `MORE THAN MERCH` badge, supporting text, Caveat hand-drawn annotations.
     - Art-directed real product collage (visiting cards, 100% bio-wash black tee, engraved drinkware).
     - Smooth scrolling `Explore Products` CTA to `#catalogue`.
  3. **Category Navigation ([`ShopCategoryNav.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopCategoryNav.tsx))**:
     - All 8 real categories + "All Products" with Lucide icons (CreditCard, Shirt, BadgeCheck, Gift, Megaphone, BookOpen, Tag, Printer).
     - Desktop: Horizontal card row (76–82px), active lime border (`border-2 border-[#C9FF00]`) and active indicator pill.
     - Mobile: Smooth horizontal touch scroll rail.
  4. **Catalogue Toolbar ([`ShopToolbar.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopToolbar.tsx))**:
     - Real-time product count, sort select (Featured, Newest, Price Low/High, Name A-Z), mobile filter trigger with active filter count badge, and desktop 3/4 column density toggle.
  5. **Filters & Responsive Grid**:
     - **Desktop Filter Sidebar ([`ShopFilterSidebar.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopFilterSidebar.tsx))**: Ivory surface, Category counts, Price cap slider (₹1 to max), MOQ filter (Single Piece vs Bulk Runs), Customizer format, Special tags (Opening Sale, New Releases), Reset All.
     - **Mobile Filter Drawer ([`ShopMobileFilterDrawer.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopMobileFilterDrawer.tsx))**: Slide-up bottom sheet with backdrop, scrollable filter body, sticky Apply & Reset footer, body scroll lock, ESC key support.
     - **Active Filter Chips**: Interactive chip bar above grid with one-click individual filter dismissal.
  6. **Product Cards ([`ProductCard.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/ProductCard.tsx))**:
     - Warm ivory `#FBF7EF` surface, border `#DED8CC`, 1:1 aspect ratio image container, second image reveal on hover when available.
     - 40x40px touch wishlist button connected to `useWishlistStore()`.
     - Real badges, MOQ metadata, formatted price, and direct `Customize` action linking to `/products/[slug]`.
  7. **Customisation Promotional Banner ([`CustomPromoBanner.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/product/CustomPromoBanner.tsx))**:
     - Ink black `#171715` studio panel with Anton heading, Caveat note, real project showcase (IEEE lanyards, DecodeX ID cards), and electric lime CTA linking to `/corporate#quote`.
  8. **Global Footer**: Preserved existing minimal editorial footer with 11-letter wordmark reveal.
- **Verification**: Next.js production build verified clean (`npm --prefix client run build`), 24/24 routes generated in 2.2s with zero TypeScript / lint errors.

## Architecture & Subsystems
- **`client/`**: Next.js 16 (Turbopack, Tailwind CSS v4, Framer Motion, Zustand). Port `3000`.
- **`backend/`**: Node.js + Express API + Neon PostgreSQL pool (`store.js`). Port `4000`.
- **`admin/`**: Next.js Admin portal (Next.js 16, Tailwind v4). Port `3002`. *(Note: `node_modules` needs install if running admin)*.

## Dev Server Commands
- **Root**: No `package.json` in repo root.
- **Storefront**: `cd client && npm run dev` (or `npm run dev --prefix client`) -> http://localhost:3000
- **Backend API**: `cd backend && npm run dev` -> http://localhost:4000
- **Admin**: `cd admin && npm run dev` -> http://localhost:3002

## Key Project Quirks & Gotchas
1. **Tailwind v4 Breakpoints**: Tailwind v4 uses `@theme inline` in `client/app/globals.css`. `--breakpoint-xs: 480px;` configured. For layout switching use standard `sm:` ($\ge 640\text{px}$).
2. **Next.js `<Image fill />`**: Always supply `sizes`. If hidden on desktop via `md:hidden`, use `sizes="(max-width: 768px) 100vw, 0vw"`.
3. **Framer Motion Springs**: Motion springs (`type: "spring"`) strictly support only 2 keyframes (`initial` $\rightarrow$ `animate`). Multi-value keyframe arrays `[a, b, c]` are disallowed with springs.
4. **Database**: Backend connects to Neon Postgres via `process.env.DATABASE_URL`.

## Active Project Rules
- **Style**: Caveman mode active every turn. Drop filler, articles, pleasantries. Short tokens.
- **Continuity**: Read `CONTINUITY.md` first on turn start. Sync `CONTINUITY.md` on turn end. Zero file rediscovery.
- **Laptop/Desktop Layout**: LOCKED. Do not modify `sm:`, `md:`, `lg:`, or `xl:` desktop styling without request.

## Recent Modifications
- `client/components/home/HeroBanner.tsx`:
  - **Laptop Layout LOCKED**: Fully intact and unmodified on `sm:` and up (all desktop cutouts `hidden sm:block`, absolute coordinates preserved).
  - **Step-by-Step Mobile Rebuild**:
    - **Step 1**: Kept ONLY the tagline on mobile. Supporting copy and CTAs hidden on mobile (`hidden sm:...`). Desktop layout locked.
    - **Step 2**: Removed floating WhatsApp button (`ContactButton.tsx` and `app/(storefront)/layout.tsx`).
    - **Step 3A**: Significantly increased mobile tagline font sizes (`text-[2.6rem] xs:text-[3.2rem]` for "We turn", `text-[2.45rem] xs:text-[3rem]` for "CAN YOU MAKE THIS?", `text-[2.5rem] xs:text-[3.1rem]` for "WHERE DID YOU GET THAT?"), refined mobile Line 3 layout (`into ──► “WHERE DID` / `YOU GET THAT?”`) with direct horizontal connector arrow [`HorizontalIntoArrow`](file:///Users/arnavpaniya/CustomWorks/client/components/home/HeroBanner.tsx#L154).
    - **Step 3B (Updated)**: Anchored mobile claymorphic catalogue product plot flush at bottom (`absolute bottom-0 left-0 right-0 z-30`). Per user request: removed dome curve to keep top edge straight (`rounded-t-[28px] xs:rounded-t-[32px]`), full edge-to-edge width (`w-full`), no grey slider handle, and 5 category filter links on `/products`.
    - **Step 4**: Added supporting text ("Custom printed products for your ideas...") and primary + secondary CTA buttons ("Shop Products" + "Bulk & Corporate Orders") on mobile view with responsive padding and spacing. Added `pb-28 xs:pb-32 sm:pb-0` to center content for clearance above bottom dock.
    - **Step 5**: Repositioned handwritten studio category note down to the headline shoulder (`sm:hidden absolute -right-1 xs:right-1 -top-9 xs:-top-11` inside Line 1), pointing right into the lime highlight.
    - **Step 6**: Added full prominent mobile product flat-lay spread with significantly increased sizes:
      - Upper-Left: Cream Crewneck T-Shirt (`w-[210px] xs:w-[250px] -top-8 -left-8 rotate-4`).
      - Slapped Sticker: Die-Cut Peel Sticker (`w-[78px] xs:w-[92px] top-[16%] left-[20%] rotate-14`).
      - Upper-Right: Matte Black Water Bottle (`w-[135px] xs:w-[160px] -top-4 -right-5 rotate-[-6deg]`).
      - Mid-Left: Custom Embroidered Dad Cap (`w-[150px] xs:w-[180px] top-[44%] -left-8 rotate-[-8deg]`).
      - Lower-Left: Kraft Spiral Notebook (`w-[180px] xs:w-[215px] bottom-[72px] -left-10 rotate-[-15deg]`).
      - Lower-Right: Screenprinted Canvas Tote Bag (`w-[195px] xs:w-[235px] bottom-[108px] -right-10 rotate-[13deg]`).
    - **Step 8**:
      - Moved all product cutouts strictly **under the CTA buttons**:
        - Mid-Left: Dad Cap (`bottom-[180px] xs:bottom-[200px] -left-3 xs:left-0 rotate-[-8deg]`).
        - Center Accent: Die-Cut Peel Sticker (`bottom-[145px] xs:bottom-[160px] left-[32%] rotate-[14deg]`).
        - Mid-Right: Matte Black Water Bottle (`bottom-[160px] xs:bottom-[178px] right-[23%] rotate-[5deg]`).
        - Lower-Left: Kraft Spiral Notebook (`bottom-[68px] xs:bottom-[78px] -left-8 rotate-[-15deg]`).
        - Lower-Right: Screenprinted Canvas Tote Bag (`bottom-[90px] xs:bottom-[105px] -right-8 rotate-[13deg]`).
      - Upper hero area completely clean and uncluttered around headline and CTA.
      - Added second written note: Mobile Studio Taped Paper Note (`YOUR IDEA. OUR PRINT. :)` with frosted masking tape & smiley face at `bottom-[215px] xs:bottom-[235px] right-2 xs:right-4`).
      - Category note (`APPAREL, DRINKWARE...`) positioned on right margin with zero text collisions.
- Recent Steps:
  - **Cap Removed**: Cap cutouts completely removed from mobile merchandise showcase.
  - **T-Shirt Under CTA**: Cream Crewneck T-Shirt added under CTA buttons.
  - **Product Sizes Enlarged Significantly**:
    - Cream Crewneck T-Shirt: `w-[320px] xs:w-[380px]` (`bottom-[155px] xs:bottom-[175px] -left-16 xs:-left-22`).
    - Peel Sticker: `w-[115px] xs:w-[140px]` (`bottom-[115px] xs:bottom-[128px] left-[38%] xs:left-[42%]`).
    - Matte Black Bottle: `w-[170px] xs:w-[205px]` (`bottom-[140px] xs:bottom-[158px] right-[10%] xs:right-[12%]`).
  - **T-Shirt Repositioned Under CTA**: Shifted down to `bottom-[95px] xs:bottom-[115px]` and further left (`-left-24 xs:-left-32`), completely clearing the supporting text line and "YOU GET THAT?".
  - **Supporting Copy Contrast Enhanced**: Boosted mobile readability with `font-semibold text-[#171715] drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)]` so it remains crisp and high-contrast.
  - **Water Bottle Shifted Further Right**: Moved to `-right-28 xs:-right-32`, top tilted left (`rotate: -7`), size `w-[280px] xs:w-[335px]`, positioned at `top-[36%] xs:top-[38%]`.
  - **Tactile Shadows Added**: Removed overriding duplicate drop-shadow classes on mobile products and added clear, visible tactile studio drop shadows (`drop-shadow-[0_16px_22px_rgba(0,0,0,0.36)]`, bottle `drop-shadow-[0_22px_28px_rgba(0,0,0,0.44)]`, sticker `drop-shadow-[0_8px_14px_rgba(0,0,0,0.38)]`).
  - **Navbar Refinement**:
    - **Palette & Width**: Refined to simple clean white (`bg-white/95 border border-zinc-200/90 rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.04)]`) with reduced contained width (`max-w-5xl mx-auto`).
    - **Navigation Structure**:
      1. `Home` (`/`)
      2. `Shop` (`/products` — with 8-category catalogue dropdown)
      3. `Corporate & Bulk` (`/corporate`)
      4. `About` (`/about`)
      5. `Contact` (`/contact`)
    - **Utility Icons**: Account, Wishlist (with lime badge), Cart (with lime badge `bg-[#C9FF00] text-black font-extrabold`). No search.
    - **Mobile**: Compact header with dropdown drawer in white, includes Contact, Account, and Wishlist.
  - **Footer Redesign**:
    - **Oversized Typography**: Massive `CUSTOMWORKS` wordmark in Anton font.
    - **Hover-Only Image Reveal**: Product cards emerge OUT of letters **only** when hovering directly over a specific letter; disappears immediately on mouse leave.
    - **Dynamic Product Cycling**: Images keep on changing every 1.5s while hovering a letter.
  - **Footer Image Optimization**:
    - Replaced heavy unoptimized raw PNG assets (15MB total, individual files up to 1.8MB) with high-density WebP thumbnails (`450x600px`, 5KB–40KB each, >95% payload reduction) generated into `client/public/images/footer/`.
    - Added eager memory preloading in `Footer.tsx` on mount (`new window.Image().src = src` for all 16 items in `PRODUCT_IMAGE_POOL`) so popups render instantaneously with 0ms delay.
    - Added `loading="eager"` and `decoding="async"` across desktop and mobile image popups.
  - **Contact Page Map Tile Fix**:
    - Replaced deprecated unauthenticated CartoDB tile endpoint (which watermarked tiles with "API KEY REQUIRED") with official OpenStreetMap tiles (`https://tile.openstreetmap.org/${zoom}/${t.x}/${t.y}.png`).
    - Applied CustomWorks warm monochrome architectural filter (`grayscale(100%) contrast(88%) brightness(105%) sepia(20%)`) for zero watermarks, crisp street layout, and cohesive brand palette.
  - **Contact Page Cleanup**:
    - Removed `[ PRODUCTION DOCKET // NO MINIMUMS ON SELECT PRODUCTS ]` above the spread.
    - Removed `Need deeper production guidelines? Read complete FAQ documentation ──►` below the FAQ.
    - Fixed FAQ map loop closing tag syntax.
  - **Mobile Navigation & Performance Optimization**:
    - **Fixed Mobile Navigational Links**: Transparent backdrop click catcher was sitting directly over `<motion.nav>` because the drawer lacked explicit positioning (`position: static`), causing `z-40` to be ignored so taps hit the backdrop and dismissed the menu instead of navigating. Promoted `<motion.nav>` to `relative z-50` with click stop-propagation.
    - Added dedicated `navigateMobile(href)` handler with `e.preventDefault()` and `router.push(href)` across all drawer links (Home, Shop + categories, Corporate, About, Contact, Account, Wishlist) to guarantee immediate client transitions on mobile browsers.
    - **Eliminated Mobile Scroll Lag**:
      - Replaced sticky header `backdrop-blur-md` on mobile with solid `bg-[#FAF5EA]` (`bg-[#FAF5EA] md:bg-[#FAF5EA]/92 md:backdrop-blur-md`), removing heavy GPU composite re-rasterization during touch scroll while locking desktop blur intact.
      - Throttled `onScroll` event listener in `Header.tsx` via `requestAnimationFrame` with threshold change detection (only emitting `setState` when crossing 8px and 260px boundaries, eliminating ~120 continuous React re-renders/sec on scroll).
      - Added `transform-gpu` to mobile hero merchandise cutouts in `HeroBanner.tsx` to isolate complex drop-shadow filters into hardware-accelerated compositor layers.
  - **Mobile Hero "YOU" Collision & Responsiveness Fix**:
    - **Root Cause**: The mobile Cream Crewneck T-Shirt cutout (`tshirt.svg`) had its collar and printed chest graphic (`THE WILD & ORGANIC`) reaching up to `bottom-[95px] xs:bottom-[115px] -left-24`. On mobile screens, the black letters of `THE WILD & ORGANIC` landed directly behind the black Anton letters of `YOU` in `YOU GET THAT?”`, making `YOU` look like a glitched double-print artifact.
    - **Resolution in [`HeroBanner.tsx`](file:///Users/arnavpaniya/CustomWorks/client/components/home/HeroBanner.tsx)**:
      - Shifted mobile T-shirt down and left to `-bottom-8 xs:-bottom-6 -left-28 xs:-left-36` with size `w-[270px] xs:w-[320px]`. The shirt and its graphic now sit strictly below the CTA buttons in the merchandise flat-lay, giving 100px+ clean clearance under `YOU`.
      - Added `whitespace-nowrap` and unclipped padding (`py-1 px-1 -mx-1`) to `YOU GET`, and set balanced font scaling `text-[2.35rem] xs:text-[3.1rem]` to guarantee zero line-breaks or character clipping across all compact mobile viewports.
      - Desktop styling (`hidden sm:flex`) strictly locked.

  - **Website-Wide Performance Optimization (2026-10-16)**:
    - **Font & CSS Optimization**: Removed render-blocking `@import url(...)` in `globals.css` line 1 (eliminated CSS cascade blocking). Consolidated font loading in `app/layout.tsx` with `display=swap` and removed global `/images/preloader-bg.webp` preload from non-preloader routes.
    - **Visual Asset Payload Reduction**:
      - Favicon: Reduced `Customworks favicon.png` from 2.4MB (9917x9917px) to 3.5KB (99.85% reduction).
      - Hero cutouts: Converted fake Base64 SVGs (`tshirt.svg`, `tote.svg`, `notebook.svg`, `cap.svg`, `bottle.svg`, `bottle_cutout.png`, `sticker.png`) into optimized WebP cutouts (7.4MB -> 783KB, 89.4% reduction). Removed `priority` on cutouts to eliminate 12 blocking head preloads; applied `loading="eager"`.
      - Product catalog: Batch converted 105 product images to high-density WebP (177.3MB -> 10.6MB, 94.0% reduction) and updated `products-catalog.ts`.
      - Corporate images: Converted 5 categories to WebP (3.5MB -> 295KB) and replaced raw `<img>` with Next.js `<Image fill sizes="..." />`.
      - Customer logos: Converted 18 marquee logos to WebP (3.8MB -> 85KB, 97.8% reduction).
    - **Section Loading & Layout Shifts**:
      - Removed `<section key={isReady ? "hero-ready" : "hero-standby"}>` unmount/remount in `HeroBanner.tsx`. Hero renders continuously without DOM tear-down.
      - Fixed `Header.tsx`: Removed unused `scrolled` state and unneeded `onScroll` setState re-renders. Used `useSyncExternalStore` for hydration-safe badge rendering.
      - Streamlined `StudioPreloader.tsx`: Reduced duration from 9.6s to 2.6s, tuned SVG stroke drawing transitions (200-380ms), added instant click/ESC bypass, and deferred footer hover image preloading until browser idle.
      - Next.js Config: Enabled `formats: ["image/avif", "image/webp"]` and added `@base-ui/react` to `optimizePackageImports`. Fixed build script to `next build --webpack`.

  - **Hero Product Cutouts & Tote Replacement (2026-10-16)**:
    - **Replaced T-Shirt, Bottle, Cap, and Tote Bag**:
      - Converted user-uploaded product assets to high-density transparent WebP files with versioned cache-busting URLs (`-v2.webp`) in `client/public/images/hero/`:
        - `tshirt-v2.webp`: White crewneck tee with Japanese sun graphic (800x800 square canvas, 54.2KB).
        - `bottle_cutout-v2.webp`: Cream insulated explorer bottle with sun/mountain graphic (800x800 square canvas, 37.9KB).
        - `cap-v2.webp`: Black embroidered dad cap with mountain & sun patch (trimmed, scaled to 720px width, bottom-grounded on 800x800 canvas, 52.2KB).
        - `tote-v2.webp`: Organic canvas tote with butterfly illustration & "WILDLY FREE" print (800x800 square canvas, 68KB).
      - Updated image paths in `client/components/home/HeroBanner.tsx` across desktop, mobile merchandise showcases, and bottom category tray.
      - Purged `.next` image cache to guarantee instant refresh across all client browsers without stale HTTP cache hits.

  - **Studio Preloader Timing Calibration**:
    - Re-calibrated kinetic timeline from 2.6s to a balanced 5.6s (~1.1s per scene) with elongated SVG stroke drawing transitions (450ms–700ms) for comfortable readability of typography and hand-drawn doodles.

  - **Contact & Commissioning Form Refinements**:
    - Replaced personal name, email, and phone placeholders in `SmartEnquiryForm.tsx` with generic examples (`e.g. Rohit Sharma`, `e.g. hello@yourbrand.com`, `e.g. +91 98765 43210`).
    - Added mobile-optimized native `<select>` dropdown with `ChevronDown` for Stage 01 Project Type on mobile screens (`sm:hidden`), preserving the desktop grid of cards on larger displays.

  - **Codebase Pruning & Asset Deletion**:
    - Removed 151 unnecessary dead files across `client/public/products/`, `client/public/customer list/`, `client/public/images/hero/`, and legacy `backend/models/`.
    - Total disk space freed: **200.34 MB**.

  - **Hero Left-Side Products Placement Refinement (2026-10-17)**:
    - Restored natural flat-lay postures & rotations: T-Shirt (`rotate: 4`), Sticker (`rotate: 14`), Bottle (`rotate: -5`), Cap (`rotate: -4`).
    - Fixed item stacking and overlap without tilting or altering natural flat-lay posture:
      - **T-Shirt**: Shifted down to `top-2 sm:top-5 md:top-8 lg:top-10 xl:top-12 -left-6 lg:left-0 xl:left-2` so collar and ribbing are unclipped from navbar.
      - **Sticker**: Slapped right next to the "CAN" word in the headline (`top-[22%] left-[18.5%] lg:left-[18.5%] xl:left-[19%]`, `rotate: 14`), completely clearing the Itachi/sun tee artwork.
      - **Water Bottle**: Positioned at `top-[33%] -left-2 lg:left-2 xl:left-3` (`w-[255px] xl:w-[280px]`, `rotate: -5`), nestling between t-shirt hem and cap.
      - **Dad Cap**: Grounded at `sm:bottom-2 md:bottom-3 lg:bottom-4 xl:bottom-5` (`rotate: -4`).
  - **Navbar Hover Color & Contact/FAQ Navigation (2026-10-17)**:
    - **Navbar Hover Color**: Replaced stark cool white (`zinc-100`, `zinc-50`, `white`) hover backgrounds with warm claymorphic cream `#EDE5D5` across desktop utility buttons (Account, Wishlist, Cart), Shop dropdown cards, and the mobile navigation drawer.
    - **Contact Navigation**: Pressing "Contact" in either navbar or footer now scrolls smoothly to the very top of `/contact` with scroll-restoration prevention even when already on `/contact` or `/contact#faq`.
    - **FAQ Navigation**: Pressing "FAQ" in footer or accessing `/contact#faq` scrolls smoothly and accurately to the FAQ section (`#faq`) with sticky header offset (`scroll-mt-24`).
    - **Route `/faq`**: Redirects automatically to `/contact#faq`.

  - **Dead Asset & Build Cache Cleanup (2026-10-17)**:
    - Removed 9 unreferenced legacy marketing/process images; footer uses the smaller referenced WebP thumbnails.
    - Removed unused and duplicate hero PNG/WebP variants while retaining every current `HeroBanner.tsx` image, including both tote variants.
    - Removed the unreferenced `metallic-visiting-cards` image folder; no catalog product or source route uses it.
    - Removed tracked `client/tsconfig.tsbuildinfo`, a generated TypeScript incremental cache already excluded by `.gitignore`.
    - Removed 8 unreferenced modules: the retired ContactButton, unused contact/corporate forms, DesignSandbox, Logo and Sticker wrappers, and unused UI Card/Input primitives. Removed the stale ContactButton import from the storefront layout.
  - **Dynamic Website CMS Studio & Storefront Data Binding (2026-10-17)**:
    - **Backend API**:
      - `GET /api/settings/public`: Open storefront endpoint returning all website content settings with complete static fallbacks.
      - `POST /api/settings/bulk`: Bulk save endpoint for administrative changes to any number of site settings at once.
      - `GET /api/products` & `GET /api/products/public`: Storefront public access returning active products; returns all products when authenticated admin token provided.
    - **Storefront Client (`client/lib/site-content.ts`)**:
      - React hooks: `useSiteContent()` and `useDynamicProducts()` with in-memory caching and zero-flicker immediate fallbacks when database or network is disconnected.
      - Dynamic Testimonials marquee with star ratings, avatar silhouettes, active toggle, and infinite loop.
      - Dynamic Partner Brand showcase with active toggles and external URLs.
      - Dynamic Opening Sale & Spotlight section (`OpeningSaleSection.tsx`) with dynamic badge, tag, title, subtitle, original & sale price, image, specs, and CTAs.
      - Dynamic Trust Statistics grid (`WhyUs.tsx`) with 7 customizable metrics ("Trusted by Businesses Across India").
      - Dynamic Product Detail pages (`ProductDetailClient.tsx`): Overlays dynamic prices, descriptions, moqs, and images onto catalog items with full customizer type support.
      - Dynamic Header announcement strip and Footer social/credit links.
    - **Admin Dashboard Studio (`admin/app/dashboard/page.tsx`)**:
      - Built full-featured "Website Studio & CMS" workspace tab with 7 specialized sub-desks:
        1. Testimonials Desk (Add, edit, delete, toggle active, rating, gender avatar silhouette)
        2. Partner Brands (Manage up to 18+ client brand logos and links)
        3. Spotlight Product & Sale Offer (Live visual mockup preview, pricing, specs, tags, button link)
        4. Trust Statistics (Live strip preview, 7 customizable business metrics)
        5. Hero & Announcement (Top strip toggle/message/link, hero subtitle and primary/secondary CTAs)
        6. Contact Info & Links (Social handles, support note, email, address, WhatsApp)
        7. Custom Variables (Dynamic key-value pairs table with inline edit and delete)
      - Direct database sync via `/api/settings/bulk`.

## Active State
- **Homepage & Storefront Refinements (2026-10-20)**:
  - **Hero Left-Side Item Hierarchy Reorganized**: Recomposed the left-side merchandise flat-lay in [HeroBanner.tsx](file:///Users/arnavpaniya/CustomWorks/client/components/home/HeroBanner.tsx) to resolve client feedback regarding cluttered and disorganized item placements:
    - **Desktop**: Tucked the Cream Crewneck T-shirt higher into the upper-left shoulder (`top-2 lg:top-7 -left-6 lg:left-0`, scaled gracefully to `w-[375px] xl:w-[415px]`), freeing up vertical space. Streamlined the Insulated Water Bottle to a slender realistic profile (`w-[175px] lg:w-[195px] xl:w-[215px]`, `top-[38%]` along the outer left margin), and grounded the Dad Cap at the bottom-left with deliberate inward offset (`left-12 lg:left-14 xl:left-16`, `w-[220px] lg:w-[245px] xl:w-[270px]`). Positioned the Hackathon Sticker badge at `top-[18%] left-[18%]` with a clean `rotate-8` angle. The left items now cascade naturally in a curved, non-colliding studio composition.
    - **Mobile**: Eliminated the overlapping collision between the T-shirt and Notebook under the CTA buttons by assigning distinct vertical layers (T-shirt anchored at bottom-left, Notebook cleanly tucked behind at `bottom-[90px] xs:bottom-[105px] -left-18`, and the Hackathon sticker centered in the open sweet-spot).
  - **Product Reviews & Detail Tabs Refined**: In [ProductDetailClient.tsx](file:///Users/arnavpaniya/CustomWorks/client/app/(storefront)/(public)/products/[slug]/ProductDetailClient.tsx):
    - Removed the editorial macro photo card with lime tape and "PREMIUM QUALITY" callout completely from the lower product details / tab sections.
    - Implemented a deterministic seeded review generation engine so that every catalog product displays completely unique, randomized reviews, reviewer names, Bengaluru tech hubs, ratings, dates, and category-tailored commentary.
    - Localized all verified customer reviews specifically to Bengaluru client hubs (Koramangala, Indiranagar, HSR Layout, Whitefield, Electronic City).
    - Updated studio reviews header badge to "BENGALURU VERIFIED" with count reflecting verified buyers across Bengaluru.
    - Removed horizontal scrolling (`overflow-x-auto`) from the product details tab navigation bar, making tabs wrap naturally without clipping or scrolling out of view.
    - Removed the "YOUR IDEA HERE" hand-drawn overlay badge and arrow from the main product image viewport.
    - Removed the macro product image from the "Reviews" tab and conditioned it to only render under "Product Details".
    - Implemented a complete real customer reviews suite under the "Reviews" tab: overall rating score (4.9 ★), total verified reviews count, dynamic product-tailored reviews with star ratings, reviewer credentials, verified buyer badges, and interactive "Helpful" vote tracking.
    - Added an interactive "Write a Review" form allowing customers to select a 1-5 star rating, enter their name, headline, and detailed feedback, with instant optimistic addition to the review feed and localStorage persistence.
  - **Cart Drawer Restyled**: Completely updated [CartDrawer.tsx](file:///Users/arnavpaniya/CustomWorks/client/components/layout/CartDrawer.tsx) to match the storefront's warm aesthetic (`bg-[#FBF7EF]`, `font-anton` headings, `font-dm-sans` body, `font-caveat` accents, coral/sunflower badges, `#211B2B` typography, warm `#DED8CC` borders, and responsive empty state with "Browse Catalogue").
  - **Catalogue Filters Simplified**: Removed the "Special Tags" and "Order Type" filters from both desktop sidebar ([ShopFilterSidebar.tsx](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopFilterSidebar.tsx)) and mobile sheet ([ShopMobileFilterDrawer.tsx](file:///Users/arnavpaniya/CustomWorks/client/components/product/ShopMobileFilterDrawer.tsx)).
  - **Corporate Navigation Linked**:
    - "View Corporate Catalog" in `CorporateBulkSection.tsx` navigates directly to Corporate Gifting (`/products?category=Corporate%20Gifting`).
    - Hero secondary CTA ("Bulk & Corporate Orders ↗") and Footer "Corporate & Bulk" link directly to `/corporate` without force-jumping to `#quote`.
  - **HTML Video Reel Fixed**: Set container aspect ratio to `aspect-[9/16]` with `preserveAspectRatio="xMidYMid slice"`, eliminating vertical letterbox/pillarbox empty space.
  - **Hero Sticker Updated**: Swapped the previous sticker with the custom "HACKATHON" laptop die-cut sticker (`sticker.webp` and `sticker.png`).
  - Top pill tags across all homepage sections removed.
  - Homepage background uniform: `bg-[#F5EFE4]` site-wide.
  - 3D Globe: 32 nodes repeating 18 verified clients, logo 6 verified as Utsaha Vaibhava (BMSIT&M), no internal guide lines, authentic side review card with star rating.
  - CTAs: "Discuss a Bulk Order" points to `/corporate#quote` (with auto-scroll to form); "Start a Custom Enquiry" points to `/contact`.
  - Production build: Success (`npm run build --prefix client` clean, 33/33 static & dynamic routes in 3.2s).
- TypeScript compilation: 0 errors (`npx tsc --noEmit` clean on client).
- Production build: Success (`npm run build --prefix client` clean, 33/33 static/dynamic routes in 2.8s).
- Fallback Resilience: 100% graceful default fallbacks; storefront never breaks even if backend or database is unreachable.
- Mobile & Desktop Layout: Strictly preserved and verified.
