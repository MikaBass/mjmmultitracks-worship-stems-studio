import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Music4, Sliders, Mic2, Disc3, Calendar, ArrowRight } from "lucide-react";
import studioImg from "@/assets/studio.jpg";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Custom Multitracks & Production | MJM Music" },
      { name: "description", content: "Custom multitrack creation, playback production, mixing & mastering, covers recording and full church event production." },
      { property: "og:title", content: "MJM Music Services" },
      { property: "og:description", content: "Custom worship music production for churches, ministries and artists." },
      { property: "og:image", content: studioImg },
    ],
  }),
  component: ServicesPage,
});

const services = [
  { icon: Music4, title: "Custom Multitrack Creation", desc: "Full bespoke stems built from your arrangement, key and tempo. Ready for ProPresenter, Ableton, Prime and beyond." },
  { icon: Sliders, title: "Playback Production", desc: "Click, guide, pads and SFX programmed to your exact set list. Show-ready files delivered fast." },
  { icon: Disc3, title: "Mixing & Mastering", desc: "Loudness, clarity and depth that translate from the studio to the stage." },
  { icon: Mic2, title: "Covers Recording", desc: "Studio re-creations of your favorite worship songs in your key and arrangement." },
  { icon: Calendar, title: "Church Event Production", desc: "Full-scale audio production for conferences, retreats and live recordings." },
];

function ServicesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0">
          <img src={studioImg} alt="Recording studio" width={1600} height={1000} className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>
        <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Production Services</p>
          <h1 className="font-display text-5xl md:text-7xl max-w-3xl leading-[1.05]">
            Crafted for your <span className="text-gradient-gold italic">sound</span>.
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
            From single-song multitracks to full-event production, our team partners with churches and artists
            to deliver world-class audio.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <div key={s.title} className="group p-8 rounded-2xl bg-gradient-card border border-border/60 hover:border-gold/50 transition-all hover:-translate-y-1">
              <div className="h-14 w-14 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center mb-6 group-hover:bg-gold/20 transition-colors">
                <s.icon className="h-6 w-6 text-gold" />
              </div>
              <p className="font-mono text-xs text-gold mb-2">0{i + 1}</p>
              <h3 className="font-display text-2xl mb-3">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-3xl bg-gradient-gold p-12 md:p-16 text-center">
          <h2 className="font-display text-3xl md:text-5xl text-primary-foreground mb-4">
            Let's build something timeless.
          </h2>
          <p className="text-primary-foreground/80 max-w-xl mx-auto mb-8">
            Tell us about your project. We'll send a personalized quote within 24 hours.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 h-14 px-8 rounded-md bg-background text-foreground font-medium hover:bg-surface-elevated transition-colors"
          >
            Start a project <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
