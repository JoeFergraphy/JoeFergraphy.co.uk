import Link from "next/link";
import Film from "@/components/Film";
import { FilmFilters, Still } from "@/components/FilmStrip";
import { LinkBar, type } from "@/components/SiteChrome";

const productLink = "underline decoration-white/60 decoration-2 underline-offset-[0.18em] hover:decoration-white";

export default function Home() {
  return (
    <main className="relative z-10 overflow-x-clip font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <FilmFilters />

      {/* The film keeps playing in its own frame, and drops to the back once you scroll */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 -z-10 h-lvh bg-black">
        <div className="film-back absolute inset-x-0 top-0 bottom-[44px] overflow-hidden">
          <div className="absolute inset-1.5">
            <Film name="london" tall first className="brightness-[0.72]" />
          </div>
          <div className="film-back-shade absolute inset-0 bg-black opacity-0" />
          <div className="film-edge absolute" />
        </div>
      </div>

      <section className="relative flex h-svh items-center justify-center px-6 text-center">
        <h1 className="film-title dirty-small">Joefergraphy Limited</h1>
        <a href="#about" className="absolute inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] mx-auto flex min-h-11 w-fit items-center text-[13px] font-medium underline-offset-4 hover:underline focus-visible:underline">
          Scroll
        </a>
      </section>

      <div id="about" className="space-y-[16svh] pb-[calc(44px+10svh+env(safe-area-inset-bottom))]">
        <Card still="tower">
          <Words>We are a UK software company. We design, build and support software that takes real work off your hands.</Words>
        </Card>
        <Card still="typing" slip>
          <Words>Spreadsheets. Tools that do not talk to each other. Old systems nobody can change. We build what replaces them.</Words>
        </Card>
        <Card still="slabs">
          <Words>
            We run our own products too:{" "}
            <a href="https://tenanttool.co.uk/" className={productLink}>TenantTool</a> for landlords and{" "}
            <a href="https://performhub.co.uk/" className={productLink}>PerformHub</a> for endurance training.
          </Words>
        </Card>
        <Card still="fins" slip>
          <Words>Tell us the problem. You get a clear scope and quote before any work starts.</Words>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <a href="/contact/" className={type.button}>Get in touch</a>
            <Link href="/services/" className="inline-flex min-h-12 items-center text-[15px] font-medium underline-offset-4 hover:underline">See our services</Link>
          </div>
        </Card>
      </div>

      <div aria-hidden="true" className="film-grain" />
      <LinkBar />
    </main>
  );
}

// One worn frame that catches and slips as it is pulled up over the film
function Card({ still, slip = false, children }: { still: string; slip?: boolean; children: React.ReactNode }) {
  return (
    <section className={`${slip ? "film-jank-b" : "film-jank-a"} relative isolate mx-7 flex min-h-[72svh] items-center justify-center px-5 py-16 text-center sm:mx-[13vw] sm:px-12`}>
      <div aria-hidden="true" className="film-cut absolute inset-0 -z-10">
        <div className="film-gate absolute -inset-5">
          <Still name={still} className="brightness-[0.38]" />
        </div>
      </div>
      <div>{children}</div>
    </section>
  );
}

function Words({ children }: { children: React.ReactNode }) {
  return (
    <p className="dirty mx-auto max-w-[24ch] text-balance text-[clamp(27px,3.7vw,58px)] font-bold leading-[1.08] tracking-[-0.035em]">
      {children}
    </p>
  );
}
