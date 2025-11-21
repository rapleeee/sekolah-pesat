import { NavBar } from "./components/NavBar";
import { HeroSection, LifeSection, NewsSection, ProgramsSection } from "./components/home/Sections";
import { Footer } from "./components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f8f8f4] text-[#0f172a]">
      <NavBar />
      <main className="pt-20">
        <HeroSection />
        <ProgramsSection />
        <LifeSection />
        <NewsSection />
      </main>
      <Footer />
    </div>
  );
}
