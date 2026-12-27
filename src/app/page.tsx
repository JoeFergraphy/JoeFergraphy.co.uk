import HomeFilm from "@/components/HomeFilm";
import { LinkBar } from "@/components/SiteChrome";

export default function Home() {
  return (
    <main className="one-screen fixed inset-0 z-10 overflow-hidden bg-black font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-white">
      <HomeFilm />
      <LinkBar />
    </main>
  );
}
