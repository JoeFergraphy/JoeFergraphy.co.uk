import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Tell Joefergraphy the problem and we will come back with a solution. Bespoke software for UK businesses.',
  keywords: ['contact', 'Joefergraphy', 'bespoke software'],
  alternates: {
    canonical: 'https://joefergraphy.co.uk/contact/',
  },
  openGraph: {
    title: 'Contact Us | Joefergraphy Limited',
    description: 'Tell Joefergraphy the problem and we will come back with a solution. Bespoke software for UK businesses.',
    url: 'https://joefergraphy.co.uk/contact/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | Joefergraphy Limited',
    description: 'Tell Joefergraphy the problem and we will come back with a solution. Bespoke software for UK businesses.',
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Schema.org markup for contact page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "name": "Contact Joefergraphy Limited",
            "description": "Tell Joefergraphy the problem and we will come back with a solution. Bespoke software for UK businesses.",
            "mainEntityOfPage": {
              "@type": "WebPage",
              "@id": "https://joefergraphy.co.uk/contact/"
            },
            "provider": {
              "@type": "Organization",
              "name": "Joefergraphy Limited",
              "url": "https://joefergraphy.co.uk"
            }
          })
        }}
      />
      {children}
    </>
  );
} 