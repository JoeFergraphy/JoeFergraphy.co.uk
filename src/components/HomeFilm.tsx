"use client";

import { useCallback, useEffect, useState } from "react";
import Film from "@/components/Film";

// When the first two cuts fall in public/film/london.mp4 and london-tall.mp4, in seconds.
// These need changing if the film is cut again.
const CUTS = [4, 6.75];
const LINES = ["You provide the problem", "We provide the solution", "Bespoke software solutions"];
const LAST = LINES.length - 1;

/** The homepage film, with a line under the name that changes on the first two cuts, then stays */
export default function HomeFilm() {
  const [line, setLine] = useState(0);

  // Only ever moves forward, so the opening lines do not come back when the film loops
  const goTo = useCallback((next: number) => setLine((now) => Math.max(now, next)), []);

  // If the film is slow, refused or turned off for less motion, change on a timer instead
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (started) return;
    const timers = [setTimeout(() => goTo(1), 6000), setTimeout(() => goTo(2), 9000)];
    return () => timers.forEach(clearTimeout);
  }, [started, goTo]);

  const onTime = useCallback(
    (seconds: number) => {
      setStarted(true);
      goTo(CUTS.filter((cut) => seconds >= cut - 0.02).length);
    },
    [goTo],
  );

  return (
    <>
      <Film name="london" tall first className="brightness-[0.58]" onTime={line < LAST ? onTime : undefined} />

      {/* A soft shadow, so the words stay readable over the shots of code */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-[260px] w-[min(760px,130vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(0,0,0,0.75),rgba(0,0,0,0.6)_45%,transparent)]"
      />

      <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center">
        <h1 className="film-title">Joefergraphy Limited</h1>
        <p className="mt-4 text-[15px] font-medium sm:text-[16px]">
          <span className="sr-only">{LINES.join(". ")}.</span>
          <span aria-hidden="true">{LINES[line]}</span>
        </p>
      </div>
    </>
  );
}
