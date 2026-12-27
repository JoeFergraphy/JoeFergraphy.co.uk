import type { Metadata } from "next";
import { serviceUrl, services, SHARE_IMAGE, SITE_URL } from "@/content/services";
import { FilmHero, FilmSection, FilmStrip } from "@/components/FilmStrip";
import { ServiceList, Steps } from "@/components/ServiceParts";
import { JsonLd, type } from "@/components/SiteChrome";

const title = "Bespoke Software Solutions UK";
const description =
  "You provide the problem, we provide the solution. Bespoke software, SaaS products, web applications, automation, AI integration and property software.";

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

      <FilmHero title="You provide the problem. We provide the solution." />

      <FilmSection title="What we do" still="servers">
        <p>
          We make bespoke software solutions for UK businesses. You tell us what is slow, broken or missing. We work
          out the solution, build it and keep it running.
        </p>
        <p>
          You do not need a specification or the technical words. A plain description of the problem is enough to
          start.
        </p>
      </FilmSection>

      <FilmSection title="Your problem, our solution" still="tower">
        <ServiceList items={services} />
      </FilmSection>

      <FilmSection title="How every project runs" still="disk">
        <Steps />
      </FilmSection>

      <FilmSection title="Got a problem to solve?" still="road">
        <p>Describe it in your own words. We will come back with questions, or with a solution and a quote.</p>
        <a href="/contact/?enquiry=custom" className={`mt-4 ${type.button}`}>Tell us the problem</a>
      </FilmSection>
    </FilmStrip>
  );
}
