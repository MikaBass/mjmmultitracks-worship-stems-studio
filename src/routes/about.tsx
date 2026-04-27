import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import studioImg from "@/assets/studio.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — MJM Music | Faith-Driven Worship Production" },
      { name: "description", content: "MJM Music is a faith-driven music production brand helping churches worship with excellence through premium multitracks and production services." },
      { property: "og:title", content: "About MJM Music" },
      { property: "og:description", content: "Our story: helping the global Church worship with excellence." },
      { property: "og:image", content: studioImg },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="mx-auto max-w-5xl px-6 py-24 md:py-32">
        <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Our Story</p>
        <h1 className="font-display text-5xl md:text-7xl leading-[1.05] mb-10">
          Music made to <span className="text-gradient-gold italic">lift</span> the Church.
        </h1>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p>
              MJM Music was born from a simple conviction: the global Church deserves world-class
              tools to lead worship with excellence — without compromise.
            </p>
            <p>
              What began as one engineer producing tracks for his local church has grown into a
              full-service production house serving thousands of worship teams across continents and languages.
            </p>
            <p className="text-foreground">
              Every multitrack we release, every stem we mix, every session we record carries the same prayer:
              that it would help someone, somewhere, encounter God.
            </p>
          </div>
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-elegant">
            <img src={studioImg} alt="MJM Music studio" width={1600} height={1000} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-px bg-border/50 rounded-2xl overflow-hidden">
          {[
            { value: "2,400+", label: "Tracks released" },
            { value: "60+", label: "Artists & ministries" },
            { value: "40+", label: "Countries served" },
          ].map((s) => (
            <div key={s.label} className="bg-background p-10 text-center">
              <p className="font-display text-5xl text-gradient-gold mb-2">{s.value}</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
