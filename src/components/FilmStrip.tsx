import Link from "next/link";
import Film from "@/components/Film";
import { LinkBar } from "@/components/SiteChrome";

/**
 * A page laid out as a strip of old film: black, grainy, with the content in
 * worn frames one above the other. Used with <FilmHero> and <FilmSection>.
 */
export function FilmStrip({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 min-h-screen overflow-x-clip bg-black font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <FilmFilters />
      <main className="pb-[calc(44px+env(safe-area-inset-bottom))]">{children}</main>
      <div aria-hidden="true" className="film-grain" />
      <LinkBar />
    </div>
  );
}

function FilmFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      {/* Roughens the edges of the frames, like the gate of an old camera */}
      <filter id="worn-edge" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="0.6" />
      </filter>
    </svg>
  );
}

export function Frame({ backdrop, className = "", children }: { backdrop: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={`relative isolate overflow-hidden ${className}`}>
      <div aria-hidden="true" className="film-weave absolute inset-1.5 -z-10">{backdrop}</div>
      <div aria-hidden="true" className="film-edge absolute -z-10" />
      {children}
    </section>
  );
}

/** The opening frame of an inner page: its title over the moving film */
export function FilmHero({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    // A little shorter than the screen, so the next frame shows below it
    <Frame
      className="flex h-[calc(100svh-104px)] min-h-[420px] flex-col items-center justify-center px-8 text-center"
      backdrop={<Film name="london" tall first className="brightness-[0.5]" />}
    >
      <Link href="/" className="absolute inset-x-0 top-6 mx-auto flex min-h-11 w-fit items-center text-[13px] font-medium uppercase tracking-[-0.02em] underline-offset-4 hover:underline">
        Joefergraphy Limited
      </Link>
      <h1 className="film-title max-w-[26ch] text-balance">{title}</h1>
      {children}
    </Frame>
  );
}

/** One frame of the strip: heading on the left, words on the right */
export function FilmSection({ title, still, children }: { title: string; still: string; children: React.ReactNode }) {
  return (
    <Frame backdrop={<Still name={still} />} className="px-8 py-16 sm:px-16 sm:py-24 lg:px-24">
      <div className="mx-auto grid max-w-6xl gap-6 lg:min-h-[38svh] lg:grid-cols-12 lg:items-center">
        <h2 className="film-title text-balance lg:col-span-5">{title}</h2>
        <div className="max-w-[62ch] space-y-4 text-[16px] leading-[1.6] text-white/90 lg:col-span-7">{children}</div>
      </div>
    </Frame>
  );
}

/** A dim still from the homepage film, dark enough to read over */
export function Still({ name }: { name: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/film/stills/${name}.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover brightness-[0.42]" />;
}
