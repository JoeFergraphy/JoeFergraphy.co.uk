"use client";

import { useEffect, useRef } from "react";

type Props = {
  name: string;
  /** There is a portrait cut called `<name>-tall` for phones */
  tall?: boolean;
  /** Load straight away rather than when it scrolls near */
  first?: boolean;
  className?: string;
  /** Told the film's position in seconds as each frame shows */
  onTime?: (seconds: number) => void;
};

const PORTRAIT = "(max-aspect-ratio: 4/5)";

/**
 * Silent, looping background footage. It only loads and plays near the screen,
 * and stays a still picture for anyone who has asked for less motion.
 */
export default function Film({ name, tall = false, first = false, className = "", onTime }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = window.matchMedia(PORTRAIT);
    let near = false;

    const update = () => {
      if (!near || calm.matches) {
        video.pause();
        return;
      }
      const src = `/film/${name}${tall && portrait.matches ? "-tall" : ""}.mp4`;
      if (video.getAttribute("src") !== src) video.src = src;
      // Browsers can refuse to play, such as in low power mode: the still stays
      video.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        update();
      },
      { rootMargin: "25%" },
    );
    observer.observe(video);
    calm.addEventListener("change", update);
    portrait.addEventListener("change", update);
    return () => {
      observer.disconnect();
      calm.removeEventListener("change", update);
      portrait.removeEventListener("change", update);
    };
  }, [name, tall]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !onTime) return;
    if (!("requestVideoFrameCallback" in video)) {
      const plain = video as HTMLVideoElement;
      const report = () => onTime(plain.currentTime);
      plain.addEventListener("timeupdate", report);
      return () => plain.removeEventListener("timeupdate", report);
    }
    const report = (_: number, frame: VideoFrameCallbackMetadata) => {
      onTime(frame.mediaTime);
      id = video.requestVideoFrameCallback(report);
    };
    let id = video.requestVideoFrameCallback(report);
    return () => video.cancelVideoFrameCallback(id);
  }, [onTime]);

  const fill = `absolute inset-0 h-full w-full object-cover ${className}`;
  return (
    <>
      <picture>
        {tall && <source media={PORTRAIT} srcSet={`/film/${name}-tall.jpg`} />}
        <img src={`/film/${name}.jpg`} alt="" loading={first ? "eager" : "lazy"} className={fill} />
      </picture>
      <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} className={`${fill} motion-reduce:hidden`} />
    </>
  );
}
