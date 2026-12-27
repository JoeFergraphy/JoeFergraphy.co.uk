import Film from "@/components/Film";

const links = [
  { name: "TenantTool", href: "https://tenanttool.co.uk/" },
  { name: "PerformHub", href: "https://performhub.co.uk/" },
  { name: "Services", href: "/services/" },
  { name: "Contact", href: "/contact/" },
  { name: "Privacy", href: "/privacy/" },
];

export default function Home() {
  return (
    <main className="one-screen fixed inset-0 z-10 overflow-hidden bg-black font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <Film name="london" tall first className="brightness-[0.72]" />

      <h1 className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-[clamp(22px,2.3vw,34px)] font-medium! uppercase leading-none tracking-[-0.03em]!">
        Joefergraphy Limited
      </h1>

      <nav aria-label="Main" className="absolute inset-x-0 bottom-0 bg-black pb-[env(safe-area-inset-bottom)]">
        <ul className="flex justify-between gap-x-3 px-4 text-[12px] font-medium sm:px-6 sm:text-[13px]">
          {links.map((link) => (
            <li key={link.name}>
              <a href={link.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:underline">
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
