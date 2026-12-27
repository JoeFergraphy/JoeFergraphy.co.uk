import type { Metadata } from "next";
import { SHARE_IMAGE, SITE_URL } from "@/content/services";
import { FilmHero, FilmSection, FilmStrip } from "@/components/FilmStrip";
import { type } from "@/components/SiteChrome";

const title = "Privacy Policy";
const description = "How Joefergraphy Limited collects, uses and protects personal data when you use joefergraphy.co.uk.";
const LAST_UPDATED = "8 November 2026";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/privacy/` },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/privacy/`,
    title: `${title} | Joefergraphy`,
    description,
    siteName: "Joefergraphy Limited",
    locale: "en_GB",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title: `${title} | Joefergraphy`, description, images: [SHARE_IMAGE.url] },
};

const link = type.link;

const sections: { heading: string; still: string; body: React.ReactNode }[] = [
  {
    heading: "Who we are",
    still: "windows",
    body: (
      <>
        <p>
          This website is run by Joefergraphy Limited, a company registered in England and Wales under company number
          16271607 (&ldquo;we&rdquo;, &ldquo;us&rdquo;). We are the data controller for personal data collected
          through joefergraphy.co.uk, and we are registered with the Information Commissioner&rsquo;s Office under
          registration number ZC278084.
        </p>
        <p>
          For anything relating to this policy or your data, email{" "}
          <a href="mailto:contact@joefergraphy.co.uk" className={link}>contact@joefergraphy.co.uk</a>.
        </p>
      </>
    ),
  },
  {
    heading: "What we collect",
    still: "cables",
    body: (
      <>
        <p><strong className="font-medium text-white">When you contact us.</strong> If you use the contact form or email us, we receive your name, email address, subject, message and the type of enquiry you chose.</p>
        <p>
          <strong className="font-medium text-white">When you browse the site.</strong> We do not use analytics,
          tracking or cookies. We do not record which pages you visit or what you click.
        </p>
        <p>
          <strong className="font-medium text-white">Hosting.</strong> Our hosting provider may keep standard
          server logs, including IP addresses, for security and to keep the site running.
        </p>
        <p>We do not sell personal data.</p>
      </>
    ),
  },
  {
    heading: "How we use it and why",
    still: "servers",
    body: (
      <>
        <p>We use contact details only to reply to your enquiry and, if you become a client, to provide the work you have asked for. The lawful basis is our legitimate interest in responding to enquiries, or taking steps at your request before entering into a contract.</p>
        <p>Server logs kept by our hosting provider are used only to keep the site secure and working.</p>
      </>
    ),
  },
  {
    heading: "Who we share it with",
    still: "tube",
    body: (
      <>
        <p>We share data only with the service providers that help us run the site:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Formspree, which delivers contact form submissions to our inbox.</li>
          <li>GitHub Pages, which hosts this website.</li>
          <li>Our email provider, which stores our correspondence with you.</li>
        </ul>
        <p>
          Some of these providers are based outside the UK, including in the United States. Where data is transferred
          abroad, we rely on the safeguards those providers offer, such as the UK International Data Transfer
          Addendum or the UK-US data bridge.
        </p>
        <p>We may also disclose data where the law requires it.</p>
      </>
    ),
  },
  {
    heading: "How long we keep it",
    still: "disk",
    body: (
      <p>
        We keep enquiry emails for as long as needed to deal with your enquiry, and for up to two years afterwards in
        case you get back in touch. If you become a client, we keep records for as long as needed for the work and
        for our legal and accounting obligations, normally six years.
      </p>
    ),
  },
  {
    heading: "Your rights",
    still: "road",
    body: (
      <>
        <p>Under UK data protection law you have the right to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>ask for a copy of the personal data we hold about you;</li>
          <li>ask us to correct or delete it;</li>
          <li>object to or ask us to restrict how we use it;</li>
          <li>ask for your data in a portable format.</li>
        </ul>
        <p>
          To exercise any of these, email{" "}
          <a href="mailto:contact@joefergraphy.co.uk" className={link}>contact@joefergraphy.co.uk</a>. We will reply
          within one month.
        </p>
        <p>
          If you are unhappy with how we have handled your data, you can complain to the Information
          Commissioner&rsquo;s Office at{" "}
          <a href="https://ico.org.uk/make-a-complaint/" className={link} rel="noopener noreferrer">ico.org.uk</a>.
        </p>
      </>
    ),
  },
  {
    heading: "Changes to this policy",
    still: "glass",
    body: <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <FilmStrip>
      <FilmHero title="Privacy policy">
        <p className="mt-4 text-[13px] font-medium">Last updated {LAST_UPDATED}</p>
      </FilmHero>

      {sections.map((s) => (
        <FilmSection key={s.heading} title={s.heading} still={s.still}>{s.body}</FilmSection>
      ))}
    </FilmStrip>
  );
}
