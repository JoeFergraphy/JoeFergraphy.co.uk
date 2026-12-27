import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, serviceUrl, services, SHARE_IMAGE, SITE_URL } from "@/content/services";
import { FilmHero, FilmSection, FilmStrip } from "@/components/FilmStrip";
import { ServiceList, Steps } from "@/components/ServiceParts";
import { JsonLd, type } from "@/components/SiteChrome";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return {};
  const url = serviceUrl(service.slug);
  return {
    title: service.metaTitle,
    description: service.metaDescription,
    keywords: service.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${service.metaTitle} | Joefergraphy`,
      description: service.metaDescription,
      siteName: "Joefergraphy Limited",
      locale: "en_GB",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.metaTitle} | Joefergraphy`,
      description: service.metaDescription,
      images: [SHARE_IMAGE.url],
    },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();
  const url = serviceUrl(service.slug);
  const related = service.related.map(getService).filter((s) => s !== undefined);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.name,
      serviceType: service.name,
      description: service.metaDescription,
      url,
      areaServed: { "@type": "Country", name: "United Kingdom" },
      provider: {
        "@type": "Organization",
        name: "Joefergraphy Limited",
        url: SITE_URL,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services/` },
        { "@type": "ListItem", position: 3, name: service.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <FilmStrip>
      <JsonLd data={structuredData} />

      <FilmHero title={service.h1.replace(/\.$/, "")}>
        <nav aria-label="Breadcrumb" className="mt-4 text-[13px] font-medium">
          <ol className="flex flex-wrap items-center justify-center gap-x-2">
            <li><Link href="/services/" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Services</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{service.name}</li>
          </ol>
        </nav>
      </FilmHero>

      <FilmSection title={service.name} still="servers">
        {service.intro.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
        <a href="/contact/?enquiry=custom" className={`mt-4 ${type.button}`}>Discuss your project</a>
      </FilmSection>

      <FilmSection title="Problems we solve" still="cables">
        <Items items={service.problems} />
      </FilmSection>

      <FilmSection title="What we build" still="tower">
        <Items items={service.builds} />
      </FilmSection>

      <FilmSection title="How we work" still="disk">
        <Steps />
      </FilmSection>

      <FilmSection title="Built by a team that ships its own software" still="tube">
        <Items items={reasons} />
        <p className="pt-4">
          <span className="font-medium text-white">Technology we use:</span> {service.stack.join(", ")}
        </p>
      </FilmSection>

      <FilmSection title="Common questions" still="windows">
        <div className="divide-y divide-white/30">
          {service.faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className={`flex cursor-pointer list-none items-center justify-between gap-6 py-4 ${type.item}`}>
                {f.q}
                <span aria-hidden="true" className="text-[24px] leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5">{f.a}</p>
            </details>
          ))}
        </div>
      </FilmSection>

      <FilmSection title="Related services" still="glass">
        <ServiceList items={related} />
      </FilmSection>

      <FilmSection title="Tell us what you need built" still="road">
        <p>Describe the problem and we will come back with questions or a proposed approach and a quote.</p>
        <a href="/contact/?enquiry=custom" className={`mt-4 ${type.button}`}>Request custom software</a>
      </FilmSection>
    </FilmStrip>
  );
}

const reasons = [
  {
    title: "We run a SaaS in production",
    body: "We develop and operate our own in-house SaaS products, so we design for the realities of live software: reliability, security and support.",
  },
  {
    title: "UK based",
    body: "A UK company working in your time zone, with direct contact with the people building your software.",
  },
  {
    title: "Built to last",
    body: "Modern, widely supported technology and clean code, so your software is straightforward to maintain and extend.",
  },
];

function Items({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.title}>
          <h3 className={type.item}>{item.title}</h3>
          <p className="mt-1">{item.body}</p>
        </div>
      ))}
    </div>
  );
}
