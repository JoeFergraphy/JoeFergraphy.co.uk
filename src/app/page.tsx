"use client";

import { motion } from "framer-motion";
import { FiArrowUpRight, FiArrowRight } from "react-icons/fi";
import SignalScene from "@/components/SignalScene";
import Scramble from "@/components/Scramble";

// Each product section gets its own shape in the mesh, set up in SignalScene
const products = [
  {
    id: "tenanttool",
    name: "TenantTool",
    body: "Property management for UK landlords, from one flat to a whole estate.",
    url: "https://tenanttool.co.uk/",
    domain: "tenanttool.co.uk",
    slot: "my-6 w-full h-[38vh] sm:my-8 sm:h-[46vh]",
  },
  {
    id: "performhub",
    name: "PerformHub",
    body: "Training plans built with your AI assistant, from your Garmin, Strava and Apple Health data.",
    url: "https://performhub.co.uk/",
    domain: "performhub.co.uk",
    // The film fades to black at its edges, so it can tuck under the text
    slot: "w-full -mb-20 -mt-10 aspect-[9/16] sm:-mb-14 sm:-mt-10 sm:aspect-video sm:max-h-[84vh] sm:w-[112vw]",
  },
];

const principles = [
  { title: "Useful first", body: "Software that removes real work from real businesses, not features for their own sake." },
  { title: "Built properly", body: "Reliable, secure and maintained for the long term, by people who use it." },
  { title: "Next generation", body: "Modern infrastructure and AI where it genuinely helps, kept out of the way where it does not." },
];

const offerings = [
  { title: "Internal tools", href: "/services/custom-software-development/", body: "Dashboards and systems that replace spreadsheets and manual admin." },
  { title: "Client portals", href: "/services/web-application-development/", body: "Secure places for customers to log in, see their records and get things done." },
  { title: "Automation", href: "/services/business-process-automation/", body: "Integrations between the tools you already use, so work moves without copy and paste." },
  { title: "SaaS products", href: "/services/saas-development/", body: "Complete products, from first prototype to launch and beyond." },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
};

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-background text-foreground">
      {/* 3D scene fixed behind everything */}
      <SignalScene className="scene-canvas fixed inset-x-0 top-0 z-0" />

      <main className="relative z-10">
        {/* Hero */}
        <section id="hero" className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 text-center">
          {/* Invisible: the mesh draws the wordmark and sizes itself from this heading */}
          <h1
            data-mesh
            className="wordmark select-none font-display text-[11vw] font-medium leading-[0.85] tracking-[-0.06em] sm:text-[8vw] lg:text-[6.5rem]"
          >
            JOEFERGRAPHY
          </h1>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.5em] text-foreground/60">
            <Scramble text="Limited" delay={1200} />
          </p>

          <motion.p
            className="mt-10 max-w-sm text-sm leading-relaxed text-foreground/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8, duration: 1.2 }}
          >
            UK software company
          </motion.p>

          <motion.a
            href="#vision"
            className="absolute bottom-8 font-mono text-[10px] uppercase tracking-[0.3em] text-foreground/60 transition-colors hover:text-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.4, duration: 1 }}
          >
            Scroll
          </motion.a>
        </section>

        {/* Vision: the mesh becomes a computer beside the copy */}
        <section id="vision" className="flex min-h-[100svh] items-center px-6 py-20 sm:px-8">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div data-mesh className="h-[36vh] lg:order-2 lg:h-[62vh]" aria-hidden="true" />
            <motion.div {...fadeUp} className="legible">
              <h2 className="max-w-xl text-balance font-display text-3xl font-medium leading-[1.05] sm:text-[2.75rem]">
                Professional, useful SaaS, built on next-generation technology.
              </h2>
              <dl className="mt-10 max-w-md space-y-6">
                {principles.map((item) => (
                  <div key={item.title}>
                    <dt className="text-lg font-medium">{item.title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-foreground/70">{item.body}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>
        </section>

        {/* Products: TenantTool's logo, then PerformHub's film, both drawn by the mesh */}
        {products.map((product) => (
          <section
            key={product.id}
            id={product.id}
            className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 py-16 text-center sm:px-8"
          >
            <motion.div {...fadeUp} className="legible relative z-10">
              <h2 className="font-display text-4xl font-medium sm:text-5xl">{product.name}</h2>
              <p className="mx-auto mt-4 max-w-md text-balance text-sm leading-relaxed text-foreground/70 sm:text-base">{product.body}</p>
            </motion.div>

            {/* The shape sits here */}
            <div data-mesh className={`shrink-0 ${product.slot}`} aria-hidden="true" />

            <motion.a
              {...fadeUp}
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="legible group relative z-10 inline-flex items-center gap-2 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-foreground/80 transition-colors hover:text-foreground"
            >
              {product.domain}
              <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </motion.a>
          </section>
        ))}

        {/* Custom software requests */}
        <section id="build" className="relative flex min-h-[100svh] items-center justify-center px-6 py-24 text-center sm:px-8">
          {/* The orb wraps the copy; on phones it is wider than the screen so its edge clears the text */}
          <div data-mesh className="absolute inset-y-0 -inset-x-[45vw] sm:inset-x-0" aria-hidden="true" />
          <motion.div {...fadeUp} className="legible relative mx-auto w-full max-w-xl">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-medium leading-[1.05] sm:text-[2.75rem]">
              Need something built?
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-foreground/70 sm:text-base">
              We design and build bespoke software for businesses, from internal tools to complete SaaS products.
              Tell us the problem and we will scope the solution.
            </p>

            <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {offerings.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.6 }}
                >
                  <h3 className="text-base font-medium">
                    <a href={item.href} className="underline decoration-foreground/0 underline-offset-4 transition-colors hover:decoration-foreground/60">
                      {item.title}
                    </a>
                  </h3>
                  <p className="mx-auto mt-2 max-w-[16rem] text-[13px] leading-relaxed text-foreground/65">{item.body}</p>
                </motion.div>
              ))}
            </div>

            <ol className="mt-10 flex flex-col items-center justify-center gap-3 whitespace-nowrap text-[13px] text-foreground/80 sm:flex-row sm:gap-6">
              {["Tell us what you need", "We scope and quote", "We build and support it"].map((step, i) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="text-foreground/50">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="/contact?enquiry=custom"
                className="group inline-flex items-center gap-3 bg-foreground px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-black [text-shadow:none] transition-colors hover:bg-white/80"
              >
                Request custom software
                <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="/services/"
                className="inline-flex items-center gap-3 border border-foreground/40 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors hover:border-foreground"
              >
                All services
              </a>
            </div>
          </motion.div>
        </section>

        {/* Closing wordmark: the mesh forms the name again, mirroring the hero */}
        <section id="outro" className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 text-center">
          <div
            data-mesh
            aria-hidden="true"
            className="wordmark select-none font-display text-[11vw] font-medium leading-[0.85] tracking-[-0.06em] sm:text-[8vw] lg:text-[6.5rem]"
          >
            JOEFERGRAPHY
          </div>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.5em] text-foreground/60">Limited</p>
          <p className="mt-10 max-w-sm text-sm leading-relaxed text-foreground/60">UK software company</p>

          <footer className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-between gap-2 px-4 py-6 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/40 sm:flex-row sm:px-8">
            <span>&copy; {new Date().getFullYear()} Joefergraphy Limited</span>
            <a href="/privacy/" className="transition-colors hover:text-foreground">Privacy</a>
          </footer>
        </section>
      </main>
    </div>
  );
}
