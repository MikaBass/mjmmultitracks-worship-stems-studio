import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/products";
import {
  ArrowRight,
  Search,
  Headphones,
  Download,
  Music2,
  Radio,
  Star,
  TrendingUp,
  Sparkles,
  Disc3,
} from "lucide-react";
import heroImg from "@/assets/hero-stage.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MJM Music — Worship Multitracks, Stems & Playback for Churches" },
      { name: "description", content: "Stream and download premium worship multitracks, stems, click tracks and custom productions. Studio quality. Instant access." },
      { property: "og:title", content: "MJM Music — Worship Multitracks" },
      { property: "og:description", content: "Studio-quality stems, click & guide tracks, and custom productions for churches & worship leaders." },
    ],
  }),
  component: Home,
});

const categories = [
  { name: "Worship", count: 840, icon: Disc3 },
  { name: "Gospel", count: 320, icon: Radio },
  { name: "Contemporary", count: 510, icon: Music2 },
  { name: "Spontaneous", count: 180, icon: Sparkles },
  { name: "Português", count: 240, icon: Headphones },
  { name: "Español", count: 195, icon: TrendingUp },
];

const benefits = [
  { icon: Headphones, title: "Studio-Quality", desc: "Mixed by award-winning engineers." },
  { icon: Download, title: "Instant Download", desc: "Files ready the second you check out." },
  { icon: Music2, title: "Universal Format", desc: "Ableton, Logic, ProPresenter, Prime." },
  { icon: Radio, title: "Built for Live", desc: "Click & guide engineered for stage." },
];

function Row({
  label,
  title,
  items,
}: {
  label: string;
  title: string;
  items: typeof products;
}) {
  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <div className="flex items-end justify-between mb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-gold mb-1.5 font-bold">
              {label}
            </p>
            <h2 className="font-sans text-2xl md:text-3xl font-extrabold tracking-tight">
              {title}
            </h2>
          </div>
          <Link
            to="/store"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-gold"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 md:gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.map((p) => (
            <ProductCard key={p.id + label} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Home() {
  const featured = products.slice(0, 6);
  const newReleases = [...products].reverse().slice(0, 6);
  const top = products.slice(2, 8);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt="Worship stage"
            width={1920}
            height={800}
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/85 to-background" />
        </div>
        <div className="relative mx-auto max-w-[1400px] px-4 md:px-6 py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold/30 bg-gold/10">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              <span className="text-[11px] uppercase tracking-[0.2em] text-gold font-bold">
                2,400+ tracks · Updated weekly
              </span>
            </div>
            <h1 className="font-sans text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05]">
              Worship multitracks
              <br />
              <span className="text-gradient-gold">for the modern Church.</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto">
              Stems, click tracks, playback files and custom productions — built
              for live worship and instant download.
            </p>

            {/* Big search */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative max-w-2xl mx-auto pt-2"
            >
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search a song, artist or album..."
                className="w-full h-14 pl-14 pr-32 rounded-full bg-surface border border-border focus:border-gold focus:outline-none text-base text-foreground placeholder:text-muted-foreground shadow-elegant"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 h-11 px-6 rounded-full bg-gradient-gold text-primary-foreground font-bold text-sm shadow-gold hover:shadow-glow transition-all"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs text-muted-foreground">
              <span>Popular:</span>
              {["Holy Fire", "Rise Up", "Sagrado", "Kingdom Come"].map((t) => (
                <Link
                  key={t}
                  to="/store"
                  className="hover:text-gold transition-colors"
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-10 border-b border-border/40">
        <div className="mx-auto max-w-[1400px] px-4 md:px-6">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {categories.map((c) => (
              <Link
                key={c.name}
                to="/store"
                className="group flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-surface border border-border/50 hover:border-gold/60 hover:bg-surface-elevated transition-all"
              >
                <c.icon className="h-5 w-5 text-gold group-hover:scale-110 transition-transform" />
                <span className="text-sm font-bold text-foreground">{c.name}</span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {c.count} tracks
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Row label="Featured" title="Featured Multitracks" items={featured} />

      {/* PROMO STRIP */}
      <section className="py-6">
        <div className="mx-auto max-w-[1400px] px-4 md:px-6">
          <div className="relative overflow-hidden rounded-xl border border-gold/40 bg-gradient-card p-6 md:p-10">
            <div className="absolute inset-0 shimmer pointer-events-none" />
            <div className="relative grid md:grid-cols-2 gap-6 items-center">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-gold font-bold mb-2">
                  MJM+ Subscription
                </p>
                <h3 className="font-sans text-2xl md:text-4xl font-black tracking-tight mb-2">
                  Unlimited downloads.
                  <br />
                  <span className="text-gradient-gold">One flat price.</span>
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Access the full catalog of multitracks, stems and playback files
                  for your team — starting at $19/month.
                </p>
              </div>
              <div className="flex md:justify-end gap-3">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-md bg-gradient-gold text-primary-foreground font-bold text-sm shadow-gold hover:shadow-glow transition-all"
                >
                  Start Free Trial <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center h-12 px-6 rounded-md border border-border bg-background/50 text-foreground hover:border-gold/60 text-sm font-medium transition-all"
                >
                  See plans
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Row label="New" title="New Releases" items={newReleases} />
      <Row label="Trending" title="Top 100 This Week" items={top} />

      {/* BENEFITS */}
      <section className="py-16 border-t border-border/40">
        <div className="mx-auto max-w-[1400px] px-4 md:px-6">
          <div className="grid gap-4 md:grid-cols-4">
            {benefits.map((b) => (
              <div
                key={b.title}
                className="flex items-start gap-4 p-5 rounded-lg bg-surface border border-border/50"
              >
                <div className="h-10 w-10 rounded-md bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                  <b.icon className="h-4 w-4 text-gold" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-bold mb-1">{b.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 border-t border-border/40">
        <div className="mx-auto max-w-[1400px] px-4 md:px-6">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-[11px] uppercase tracking-[0.25em] text-gold mb-2 font-bold">
              Loved by leaders
            </p>
            <h2 className="font-sans text-3xl md:text-4xl font-extrabold">
              Trusted by worship teams worldwide.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { name: "Pastor David K.", role: "Hillside Church", quote: "MJM tracks transformed our Sunday services. Quality is unmatched." },
              { name: "Sarah M.", role: "Worship Leader", quote: "I've used every major platform — MJM is on another level." },
              { name: "Coro Esperanza", role: "Iglesia Vida", quote: "Las pistas en español son una bendición. Calidad profesional." },
            ].map((t) => (
              <div
                key={t.name}
                className="p-6 rounded-lg bg-surface border border-border/50 hover:border-gold/40 transition-colors"
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed mb-5">
                  "{t.quote}"
                </p>
                <div>
                  <p className="text-sm font-bold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-16 border-t border-border/40">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-sans text-2xl md:text-4xl font-extrabold mb-3">
            Get new releases <span className="text-gradient-gold">first</span>.
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            12,000+ worship leaders. New multitracks every week.
          </p>
          <form
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 h-11 px-4 rounded-md bg-surface border border-border focus:border-gold focus:outline-none text-sm"
            />
            <button className="h-11 px-6 rounded-md bg-gradient-gold text-primary-foreground font-bold text-sm shadow-gold hover:shadow-glow transition-all">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
