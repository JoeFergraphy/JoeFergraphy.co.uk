import Film from "@/components/Film";
import { LinkBar } from "@/components/SiteChrome";

export default function Home() {
  return (
    <main className="one-screen fixed inset-0 z-10 overflow-hidden bg-black font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <Film name="london" tall first className="brightness-[0.58]" />

      <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center">
        <h1 className="film-title">Joefergraphy Limited</h1>
        <p className="mt-4 text-[15px] font-medium sm:text-[16px]">We provide custom SaaS solutions</p>
      </div>

      <LinkBar />
    </main>
  );
}
