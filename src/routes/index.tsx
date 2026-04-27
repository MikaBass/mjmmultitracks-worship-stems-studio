import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { Waveform } from "@/components/Waveform";
import { products } from "@/lib/products";
import { ArrowRight, Download, Headphones, Music2, Radio, Sparkles, Star } from "lucide-react";
import heroImg from "@/assets/hero-stage.jpg";
import waveImg from "@/assets/waveform.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MJM Music — Worship Multitracks for Churches & Musicians" },
      { name: "description", content: "Premium worship multitracks, stems, click tracks and custom productions. Studio quality. Instant download. Built for live worship." },
      { property: "og:title", content: "MJM Music — Premium Worship Multitracks" },
      { property: "og:description", content: "Studio-quality stems, click & guide tracks, and custom productions for churches & worship leaders." },
    ],
  }),
  component: Home,
});

const benefits = [
  { icon: Headphones, title: "Studio-Quality Audio", desc: "Mixed and mastered by award-winning engineers for flawless live reproduction." },
  { icon: Download, title: "Instant Download", desc: "Receive your multitracks the moment your purchase is complete." },
  { icon: Music2, title: "Universal Compatibility", desc: "Works with Ableton, Logic, ProPresenter, Prime, MainStage and more." },
  { icon: Radio, title: "Built for Live Worship", desc: "Click, guide and stems engineered specifically for the worship platform." },
];

const testimonials = [
  { name: "Pastor David K.", role: "Hillside Church", quote: "MJM tracks transformed our Sunday services. The quality is unmatched and the team is a true blessing." },
  { name: "Sarah M.", role: "Worship Leader", quote: "I've used every major multitrack platform — MJM is on another level. The mixes sit perfectly in our room." },
  { name: "Coro Esperanza", role: "Iglesia Vida", quote: "Las pistas en español son una bendición. Calidad profesional y atención al detalle increíble." },
];

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="Worship stage with golden lights" width={1920} height={1080} className="h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        </div>
        <div className="relative mx-auto max-w-7xl px-6 pt-24 pb-32 md:pt-40 md:pb-48">
          <div className="max-w-3xl space-y-8 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              <span className="text-xs uppercase tracking-[0.2em] text-gold">Faith-driven music production</span>
            </div>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[1.05] text-foreground">
              Professional <span className="text-gradient-gold italic">Worship</span> Multitracks for Churches &amp; Musicians
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Premium stems, click tracks, backing tracks and custom productions —
              crafted to elevate every moment of worship.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/store"
                className="group inline-flex items-center gap-2 h-14 px-8 rounded-md bg-gradient-gold text-primary-foreground font-medium shadow-gold hover:shadow-glow transition-all"
              >
                Shop Now
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/store"
                className="inline-flex items-center gap-2 h-14 px-8 rounded-md border border-border bg-surface/50 backdrop-blur text-foreground hover:border-gold/60 transition-all"
              >
                Browse Catalog
              </Link>
            </div>
            <div className="flex items-center gap-6 pt-4">
              <Waveform bars={28} />
              <div className="text-xs text-muted-foreground uppercase tracking-widest">
                <span className="text-gold font-mono text-base">2,400+</span> tracks · 60+ artists
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED CAROUSEL */}
      <section className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Featured</p>
              <h2 className="font-display text-4xl md:text-5xl">New &amp; trending releases</h2>
            </div>
            <Link to="/store" className="hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="relative py-24 md:py-32">
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: `url(${waveImg})`, backgroundSize: "cover", backgroundPosition: "center" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="max-w-2xl mb-16">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Why MJM</p>
            <h2 className="font-display text-4xl md:text-5xl">Engineered for excellence on every stage.</h2>
          </div>
          <div className="grid gap-px bg-border/50 rounded-2xl overflow-hidden md:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => (
              <div key={b.title} className="bg-background p-8 hover:bg-surface transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center mb-6 group-hover:bg-gold/20 transition-colors">
                  <b.icon className="h-5 w-5 text-gold" />
                </div>
                <h3 className="font-display text-xl mb-3">{b.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Loved by leaders</p>
            <h2 className="font-display text-4xl md:text-5xl">Trusted by worship teams worldwide.</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="p-8 rounded-2xl bg-gradient-card border border-border/60 hover:border-gold/40 transition-colors">
                <div className="flex gap-1 mb-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-foreground/90 leading-relaxed mb-6 font-display text-lg italic">
                  "{t.quote}"
                </p>
                <div>
                  <p className="text-sm font-medium text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-6">
          <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-card p-12 md:p-16 text-center">
            <div className="absolute inset-0 shimmer pointer-events-none" />
            <div className="relative">
              <h2 className="font-display text-3xl md:text-5xl mb-4">
                Get new releases <span className="text-gradient-gold">first</span>.
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                Join 12,000+ worship leaders. New multitracks every week, plus subscriber-only discounts.
              </p>
              <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 h-12 px-4 rounded-md bg-background border border-border focus:border-gold focus:outline-none text-foreground placeholder:text-muted-foreground"
                />
                <button className="h-12 px-6 rounded-md bg-gradient-gold text-primary-foreground font-medium shadow-gold hover:shadow-glow transition-all">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
