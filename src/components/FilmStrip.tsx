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

/** The SVG filters behind the worn frames and the dirty lettering */
export function FilmFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      {/* Roughens the edges of the frames, like the gate of an old camera */}
      <filter id="worn-edge" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="0.6" />
      </filter>
      {/* The same rough edge cut out of a picture, leaving the picture itself alone */}
      <filter id="worn-cut">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="9" />
        <feDisplacementMap in="SourceAlpha" scale="10" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="0.6" result="edge" />
        <feComposite in="SourceGraphic" in2="edge" operator="in" />
      </filter>
      {/* Ragged, chipped letters, with a gentler set for small type. Each has three
          versions, swapped like film frames so the dirt moves */}
      {[
        { id: "dirty", ragged: 4, grain: 5.4, chips: 10.4 },
        { id: "dirty-small", ragged: 2, grain: 5.7, chips: 12.6 },
      ].flatMap((set) =>
        [3, 11, 27].map((seed, i) => (
          <filter key={set.id + seed} id={`${set.id}-${i + 1}`} x="-4%" y="-8%" width="108%" height="116%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed={seed} result="rough" />
            <feDisplacementMap in="SourceGraphic" in2="rough" scale={set.ragged} xChannelSelector="R" yChannelSelector="G" result="ragged" />
            {/* Fine grain eaten out of the ink */}
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={seed + 1} />
            <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7.5 ${set.grain}`} result="grain" />
            <feComposite in="ragged" in2="grain" operator="in" result="grainy" />
            {/* Larger chips and scuffs */}
            <feTurbulence type="fractalNoise" baseFrequency="0.06 0.14" numOctaves="4" seed={seed + 2} />
            <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -14 ${set.chips}`} result="chips" />
            <feComposite in="grainy" in2="chips" operator="in" />
          </filter>
        )),
      )}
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
export function Still({ name, className = "brightness-[0.42]" }: { name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/film/stills/${name}.jpg`} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}
