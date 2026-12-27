import './globals.css';
import type { Metadata } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';

const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'Joefergraphy | Bespoke Software Solutions UK',
    template: '%s | Joefergraphy',
  },
  description: 'You provide the problem, we provide the solution. Joefergraphy is a UK company that designs, builds and supports bespoke software for businesses.',
  keywords: ['software development company UK', 'specialist software development', 'custom software development UK', 'bespoke software UK', 'SaaS development UK', 'bespoke software solutions', 'Joefergraphy'],
  authors: [{ name: 'Joefergraphy Limited' }],
  creator: 'Joefergraphy Limited',
  publisher: 'Joefergraphy Limited',
  formatDetection: {
    email: false,
    telephone: false,
  },
  metadataBase: new URL('https://joefergraphy.co.uk'),
  alternates: {
    canonical: 'https://joefergraphy.co.uk/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '120x120', type: 'image/png' },
      { url: '/favicon/apple-touch-icon-152x152.png', sizes: '152x152', type: 'image/png' },
      { url: '/favicon/apple-touch-icon-180x180.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { url: '/favicon/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://joefergraphy.co.uk',
    siteName: 'Joefergraphy Limited',
    title: 'Bespoke software solutions',
    description: 'You provide the problem, we provide the solution. Joefergraphy is a UK company that designs, builds and supports bespoke software for businesses.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bespoke software solutions',
    description: 'You provide the problem, we provide the solution. Joefergraphy is a UK company that designs, builds and supports bespoke software for businesses.',
  },
  verification: {
    google: 'IxeybyQjZ_GYb1Fcps4U7lTLggTOcQWQKH-6INdVKGk', // Replace with your actual verification token when available
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <meta name="google-site-verification" content="IxeybyQjZ_GYb1Fcps4U7lTLggTOcQWQKH-6INdVKGk" />
        {/* Structured data for business information */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Joefergraphy Limited",
              "url": "https://joefergraphy.co.uk",
              "logo": "https://joefergraphy.co.uk/favicon/JF-512x512.png",
              "description": "UK company that designs, builds and supports bespoke software solutions for businesses",
              "areaServed": "GB",
              "knowsAbout": ["Custom software development", "SaaS development", "Web application development", "Business process automation", "AI integration", "Property software"],
              "sameAs": [
                // Add your social media profiles here when available
              ],
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "UK"
              }
            })
          }}
        />
      </head>
      <body className={`${grotesk.variable} ${jetbrains.variable} font-sans antialiased`}>
        <div className="vignette" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
