import Link from "next/link";

// Header and footer for the inner pages, in the same format as the homepage.
// Server-rendered so every link is crawlable.

const pageLinks = [
  { name: "TenantTool", href: "https://tenanttool.co.uk/" },
  { name: "PerformHub", href: "https://performhub.co.uk/" },
  { name: "Services", href: "/services/" },
  { name: "Contact", href: "/contact/" },
  { name: "Privacy", href: "/privacy/" },
];

const barLink = "inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:underline";

// Shared type styles, so every inner page reads as one site
export const type = {
  title: "text-[clamp(38px,7vw,96px)] font-medium! leading-[0.95] tracking-[-0.045em]! text-balance",
  heading: "text-[clamp(24px,2.6vw,36px)] font-medium! leading-[1.05] tracking-[-0.03em]!",
  item: "text-[18px] font-medium! leading-snug tracking-[-0.015em]!",
  lead: "text-[clamp(18px,1.6vw,22px)] leading-[1.45] text-white/80",
  body: "text-[16px] leading-[1.6] text-white/70",
  link: "text-white underline decoration-white/40 underline-offset-4 hover:decoration-white",
  button: "inline-flex min-h-12 items-center bg-white px-6 text-[15px] font-medium text-black hover:bg-white/85",
};

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col bg-black font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <header className="px-4 pt-3 sm:px-6">
        <Link href="/" className="inline-flex min-h-11 items-center text-[17px] font-medium uppercase tracking-[-0.03em]">
          Joefergraphy Limited
        </Link>
      </header>
      <main className="flex-1 px-4 sm:px-6">{children}</main>
      <SiteFooter />
    </div>
  );
}

// A full-width row: heading on the left, content on the right
export function Row({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-white/20 py-12 sm:py-16 lg:grid-cols-12">
      <h2 id={id} className={`${type.heading} lg:col-span-4`}>{title}</h2>
      <div className="lg:col-span-7 lg:col-start-6">{children}</div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-12 px-4 pb-[env(safe-area-inset-bottom)] text-[12px] font-medium sm:px-6 sm:text-[13px]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 text-white/60">
        <p>&copy; {new Date().getFullYear()} Joefergraphy Limited</p>
        <a href="mailto:contact@joefergraphy.co.uk" className={barLink}>contact@joefergraphy.co.uk</a>
      </div>
      <nav aria-label="Main">
        <ul className="flex justify-between gap-x-3">
          {pageLinks.map((link) => (
            <li key={link.name}>
              <a href={link.href} className={barLink}>{link.name}</a>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
