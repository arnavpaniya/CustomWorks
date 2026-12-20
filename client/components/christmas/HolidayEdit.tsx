import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Holly from "./Holly";
import GiftRibbon from "./GiftRibbon";

// "Gifts" — the section under the Christmas hero, shown only while the
// Christmas theme is on (hidden by .cw-xmas-only otherwise; the images are
// lazy, so nothing is downloaded while it is hidden).
// Prices are the catalogue's starting prices (lib/products-catalog.ts).
const GIFTS = [
  {
    name: "Photo mugs",
    note: "Ceramic mugs printed with your photos or logo",
    price: "From ₹200",
    image: "/products/custom-mugs/custom_mugs_1.webp",
    alt: "A white mug printed with a grid of family photos",
    href: "/products/custom-mugs",
  },
  {
    name: "Corporate diaries",
    note: "A5 or A4, hardbound or soft cover",
    price: "From ₹310",
    image: "/products/diaries-a5/diaries_a5_3.webp",
    alt: "An open navy hardbound diary with a pen",
    href: "/products/corporate-diaries",
  },
  {
    name: "Desk calendars",
    note: "A square desk calendar with your branding",
    price: "From ₹280",
    image: "/products/table-calendar-square/table_calendar_square_1.webp",
    alt: "A white spiral desk calendar on a desk",
    href: "/products/table-calendar-square",
  },
  {
    name: "Gift sets",
    note: "Bottle, notebook and cards in a branded box",
    price: "Made to order",
    image: "/images/corporate_box.webp",
    alt: "A navy gift box with a bottle, notebook and cards",
    href: "/categories/corporate-gifting",
  },
];

export default function HolidayEdit() {
  return (
    <section id="gifts" className="cw-xmas-only cw-xmas-gifts" aria-labelledby="gifts-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="cw-xmas-gifts-head">
          <div>
            <p className="cw-xmas-edit-eyebrow">
              <Holly className="w-7 h-auto" />
              The Holiday Edit
            </p>
            <h2 id="gifts-title" className="cw-xmas-gifts-title">
              Gifts they&rsquo;ll <em>keep.</em>
            </h2>
          </div>
          <div className="cw-xmas-gifts-side">
            <p>Designed by you and made to order in our Bangalore studio.</p>
            <Link href="/products" className="cw-xmas-btn-link">
              See every product <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ul className="cw-xmas-gifts-grid">
          {GIFTS.map((g) => (
            <li key={g.name}>
              <Link href={g.href} className="cw-xmas-gift">
                <GiftRibbon />
                <div className="cw-xmas-gift-img">
                  <Image src={g.image} alt={g.alt} fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw" className="object-cover" />
                </div>
                <div className="cw-xmas-gift-body">
                  <div>
                    <h3 className="cw-xmas-gift-name">{g.name}</h3>
                    <p className="cw-xmas-gift-note">{g.note}</p>
                  </div>
                  <ArrowUpRight className="cw-xmas-gift-arrow" aria-hidden="true" />
                </div>
                <p className="cw-xmas-gift-price">{g.price}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
