import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_CONFIG } from "@/config/contact";
import { safeJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Custom Printing FAQs",
  description: "Answers about custom printing, corporate enquiries, sharing artwork and checking an existing order.",
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    title: "Custom Printing FAQs | CustomWorks",
    description: "Answers about custom printing, corporate enquiries, sharing artwork and checking an existing order.",
    url: `${SITE_URL}/faq`,
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: CONTACT_CONFIG.faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function FAQPage() {
  return (
    <article className="min-h-screen bg-[color:var(--cw-paper3)] px-4 py-12 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm">
          <Link href="/">Home</Link> / Frequently asked questions
        </nav>
        <header className="mb-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest">CustomWorks help</p>
          <h1 className="text-4xl font-bold">Frequently asked questions</h1>
          <p className="mt-4 max-w-2xl text-neutral-700">Answers about custom printing, corporate enquiries, artwork and order status. For product-specific materials, options and minimum quantities, check that product’s page.</p>
        </header>
        <div className="divide-y divide-neutral-300 border-y border-neutral-300">
          {CONTACT_CONFIG.faq.map(({ question, answer }) => (
            <section key={question} className="py-6">
              <h2 className="text-xl font-semibold">{question}</h2>
              <p className="mt-2 leading-7 text-neutral-700">{answer}</p>
            </section>
          ))}
        </div>
        <p className="mt-8">Have another question? <Link className="underline" href="/contact">Contact CustomWorks</Link> or <Link className="underline" href="/products">browse products</Link>.</p>
      </div>
    </article>
  );
}
