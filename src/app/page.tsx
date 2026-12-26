import Film from "@/components/Film";

// The footage speaks for itself: names are only given to screen readers
const screens = [
  { film: "tenanttool", tall: true, href: "https://tenanttool.co.uk/", label: "Visit TenantTool" },
  { film: "performhub", tall: true, href: "https://performhub.co.uk/", label: "Visit PerformHub" },
  { film: "glass", tall: false, href: "/services/", label: "Visit our custom software services" },
];

const footerLink = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

export default function Home() {
  return (
    <div className="relative z-10 bg-black font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <main>
        <section className="@container relative h-[100svh] min-h-[480px] overflow-hidden">
          <Film name="street" first className="brightness-[0.6]" />
          {/* Sized so the name runs from edge to edge, 24px in from each side */}
          <h1 className="relative whitespace-nowrap px-6 pt-7 text-[calc((100cqw-48px)/7.6)] font-bold! uppercase leading-[0.8] tracking-[-0.055em]!">
            Joefergraphy
          </h1>
        </section>

        {screens.map((screen) => (
          <a
            key={screen.film}
            href={screen.href}
            aria-label={screen.label}
            className="group relative block h-[100svh] min-h-[480px] overflow-hidden focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-white"
          >
            <Film name={screen.film} tall={screen.tall} />
            <span className="absolute bottom-6 right-6 inline-flex min-h-11 items-center bg-white px-5 text-[14px] font-medium text-black group-hover:bg-black group-hover:text-white">
              Visit
            </span>
          </a>
        ))}
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-x-7 px-6 py-5 text-[13px]">
        <span>&copy; {new Date().getFullYear()} Joefergraphy Limited</span>
        <a href="mailto:contact@joefergraphy.co.uk" className={footerLink}>contact@joefergraphy.co.uk</a>
        <a href="/contact/" className={footerLink}>Contact</a>
        <a href="/privacy/" className={footerLink}>Privacy</a>
      </footer>
    </div>
  );
}
