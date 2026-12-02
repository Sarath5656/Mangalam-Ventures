import { SiteShell } from "@/components/SiteShell";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { Voyage } from "@/components/sections/Voyage";
import { Process } from "@/components/sections/Process";
import { Verification } from "@/components/sections/Verification";
import { Enquiry } from "@/components/sections/Enquiry";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <SiteShell>
      {/* Hero is sticky inside this wrapper; About slides over it like a curtain. */}
      <div className="relative">
        <Hero />
        <About />
      </div>
      <Voyage />
      <Services />
      <Process />
      <Verification />
      <Enquiry />
      <Contact />
    </SiteShell>
  );
}
