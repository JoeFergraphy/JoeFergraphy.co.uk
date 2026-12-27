import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, processSteps, serviceUrl, services, SHARE_IMAGE, SITE_URL } from "@/content/services";
import { JsonLd, PageShell, Row, type } from "@/components/SiteChrome";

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
    <PageShell>
      <JsonLd data={structuredData} />

      <div className="pb-16 pt-16 sm:pb-24 sm:pt-28">
        <nav aria-label="Breadcrumb" className="mb-6 text-[15px] text-white/60">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li><Link href="/services/" className="underline-offset-4 hover:text-white hover:underline">Services</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{service.name}</li>
          </ol>
        </nav>
        <h1 className={`max-w-[18ch] ${type.title}`}>{service.h1}</h1>
        <div className={`mt-10 max-w-[62ch] space-y-4 ${type.lead}`}>
          {service.intro.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <a href="/contact/?enquiry=custom" className={`mt-10 ${type.button}`}>Discuss your project</a>
      </div>

      <Row title="Problems we solve" id="problems">
        <Items items={service.problems} />
      </Row>

      <Row title="What we build" id="builds">
        <Items items={service.builds} />
      </Row>

      <Row title="How we work" id="process">
        <ol className="space-y-8">
          {processSteps.map((step) => (
            <li key={step.title}>
              <h3 className={type.item}>{step.title}</h3>
              <p className={`mt-1 max-w-[60ch] ${type.body}`}>{step.body}</p>
            </li>
          ))}
        </ol>
      </Row>

      <Row title="Built by a team that ships its own software" id="why">
        <Items items={reasons} />
        <p className={`mt-10 ${type.body}`}>
          <span className="text-white">Technology we use:</span> {service.stack.join(", ")}
        </p>
      </Row>

      <Row title="Common questions" id="faqs">
        <div className="divide-y divide-white/20 border-b border-white/20">
          {service.faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className={`flex cursor-pointer list-none items-center justify-between gap-6 py-5 ${type.item}`}>
                {f.q}
                <span aria-hidden="true" className="text-[24px] leading-none text-white/60 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className={`max-w-[62ch] pb-6 ${type.body}`}>{f.a}</p>
            </details>
          ))}
        </div>
      </Row>

      <Row title="Related services" id="related">
        <ul className="space-y-8">
          {related.map((r) => (
            <li key={r.slug}>
              <a href={`/services/${r.slug}/`} className="group block">
                <h3 className={`${type.item} underline-offset-4 group-hover:underline`}>{r.name}</h3>
                <p className={`mt-1 ${type.body}`}>{r.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      </Row>

      <Row title="Tell us what you need built.">
        <p className={`max-w-[50ch] ${type.lead}`}>
          Describe the problem and we will come back with questions or a proposed approach and a quote.
        </p>
        <a href="/contact/?enquiry=custom" className={`mt-8 ${type.button}`}>Request custom software</a>
      </Row>
    </PageShell>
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
          <p className={`mt-1 ${type.body}`}>{item.body}</p>
        </div>
      ))}
    </div>
  );
}
