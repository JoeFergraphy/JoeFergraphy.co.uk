import type { Metadata } from "next";
import { processSteps, serviceUrl, services, SHARE_IMAGE, SITE_URL } from "@/content/services";
import { JsonLd, PageShell, Row, type } from "@/components/SiteChrome";

const title = "Specialist Software Development Services UK";
const description =
  "Specialist software development in the UK: custom software, SaaS products, web applications, automation, AI integration and property software.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "software development UK",
    "specialist software development",
    "software development company UK",
    "bespoke software development UK",
    "UK software developers",
  ],
  alternates: { canonical: `${SITE_URL}/services/` },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/services/`,
    title: `${title} | Joefergraphy`,
    description,
    siteName: "Joefergraphy Limited",
    locale: "en_GB",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title: `${title} | Joefergraphy`, description, images: [SHARE_IMAGE.url] },
};

export default function ServicesPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Software development services",
      itemListElement: services.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: serviceUrl(s.slug),
        name: s.name,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services/` },
      ],
    },
  ];

  return (
    <PageShell>
      <JsonLd data={structuredData} />

      <div className="pb-16 pt-16 sm:pb-24 sm:pt-28">
        <h1 className={`max-w-[14ch] ${type.title}`}>Specialist software development in the UK.</h1>
        <div className={`mt-10 max-w-[60ch] space-y-4 ${type.lead}`}>
          <p>
            Joefergraphy designs and builds professional, useful software for UK businesses. From bespoke internal
            systems to complete SaaS products, we focus on software that removes real work and keeps running reliably
            long after launch.
          </p>
          <p>
            We also develop and run our own in-house SaaS products, so every client project benefits from first-hand
            experience of operating software in production.
          </p>
        </div>
      </div>

      <section aria-labelledby="all-services" className="pb-12">
        <h2 id="all-services" className="sr-only">What we do</h2>
        <ul>
          {services.map((s) => (
            <li key={s.slug} className="border-t border-white/20">
              <a href={`/services/${s.slug}/`} className="group grid gap-2 py-7 lg:grid-cols-12 lg:items-baseline lg:gap-6">
                <h3 className={`${type.heading} underline-offset-[6px] group-hover:underline group-hover:decoration-2 lg:col-span-5`}>{s.name}</h3>
                <p className={`${type.body} lg:col-span-7 lg:col-start-6`}>{s.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Row title="How every project runs" id="process">
        <ol className="space-y-8">
          {processSteps.map((step) => (
            <li key={step.title}>
              <h3 className={type.item}>{step.title}</h3>
              <p className={`mt-1 max-w-[60ch] ${type.body}`}>{step.body}</p>
            </li>
          ))}
        </ol>
      </Row>

      <Row title="Need something built?">
        <p className={type.lead}>Tell us the problem and we will scope the solution.</p>
        <a href="/contact/?enquiry=custom" className={`mt-8 ${type.button}`}>Request custom software</a>
      </Row>
    </PageShell>
  );
}
