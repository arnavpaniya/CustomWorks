# Project Continuity Snapshot

**Last Updated**: 2026-10-15  
**Last Task**: Refined footer `CUSTOMWORKS` wordmark pop-up: reduced image dimensions, slowed emerging transition with smooth cubic-bezier curve (`[0.16, 1, 0.3, 1]`), and added dynamic bilateral letter-shifting on both sides as image emerges.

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
    - **Tagline**: Official company tagline: `YOUR IDEA. OUR PRINT.` / `DESIGN YOUR OWN PRODUCTS.`
    - **Top Row Navigation**: Distinct destinations: `Shop` (`/products`), `Company` (`/about`), `Help` (`/faq`), `Contact` (`/contact`), `Make It Yours ↗` (`/corporate`). Textual doodle removed.
    - **Social Channels**: Only Instagram (`https://www.instagram.com/customworks.in...`) and WhatsApp (`https://wa.me/919632022529`). YouTube and LinkedIn excised.

## Active State
- TypeScript compilation: 0 errors (`npx tsc --noEmit` clean).
- Navbar: Clean white floating bar (`max-w-5xl`), `Customise` -> `/contact`, `Shop` with dropdown.
- Footer: Editorial studio footer, image emerges only on letter hover and cycles images, Instagram + WhatsApp only.
- Desktop layout: Strictly locked.
- Mobile layout: Intact and responsive.


