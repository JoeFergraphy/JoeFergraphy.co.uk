// The links and type styles shared by every page.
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
  heading: "text-[clamp(24px,2.6vw,36px)] font-medium! leading-[1.05] tracking-[-0.03em]!",
  item: "text-[18px] font-medium! leading-snug tracking-[-0.015em]!",
  body: "text-[16px] leading-[1.6] text-white/70",
  link: "text-white underline decoration-white/40 underline-offset-4 hover:decoration-white",
  button: "inline-flex min-h-12 items-center bg-white px-6 text-[15px] font-medium text-black hover:bg-white/85",
};

function LinkRow() {
  return (
    <nav aria-label="Main">
      <ul className="flex justify-between gap-x-3">
        {pageLinks.map((link) => (
          <li key={link.name}>
            <a href={link.href} className={barLink}>{link.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// The row of links pinned to the bottom of the pages that show film
export function LinkBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 bg-black px-4 pb-[env(safe-area-inset-bottom)] text-[12px] font-medium sm:px-6 sm:text-[13px]">
      <LinkRow />
    </div>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
