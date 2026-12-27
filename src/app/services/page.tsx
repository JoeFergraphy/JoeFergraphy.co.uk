import type { Metadata } from "next";
import { serviceUrl, services, SHARE_IMAGE, SITE_URL } from "@/content/services";
import { FilmHero, FilmSection, FilmStrip } from "@/components/FilmStrip";
import { ServiceList, Steps } from "@/components/ServiceParts";
import { JsonLd, type } from "@/components/SiteChrome";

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
    <FilmStrip>
      <JsonLd data={structuredData} />

      <FilmHero title="Specialist software development in the UK" />

      <FilmSection title="What we do" still="servers">
        <p>
          Joefergraphy designs and builds professional, useful software for UK businesses. From bespoke internal
          systems to complete SaaS products, we focus on software that removes real work and keeps running reliably
          long after launch.
        </p>
        <p>
          We also develop and run our own in-house SaaS products, so every client project benefits from first-hand
          experience of operating software in production.
        </p>
      </FilmSection>

      <FilmSection title="Our services" still="tower">
        <ServiceList items={services} />
      </FilmSection>

      <FilmSection title="How every project runs" still="disk">
        <Steps />
      </FilmSection>

      <FilmSection title="Need something built?" still="road">
        <p>Tell us the problem and we will scope the solution.</p>
        <a href="/contact/?enquiry=custom" className={`mt-4 ${type.button}`}>Request custom software</a>
      </FilmSection>
    </FilmStrip>
  );
}
