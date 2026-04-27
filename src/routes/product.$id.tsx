import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { Waveform } from "@/components/Waveform";
import { products } from "@/lib/products";
import { Check, Download, Heart, Pause, Play, ShoppingBag } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.title} — ${loaderData.product.artist} | MJM Music` },
          { name: "description", content: `Download ${loaderData.product.title} by ${loaderData.product.artist}. Multitrack stems, click & guide tracks. Key ${loaderData.product.key}, ${loaderData.product.bpm} BPM.` },
          { property: "og:title", content: `${loaderData.product.title} — MJM Music` },
          { property: "og:description", content: `Multitrack stems by ${loaderData.product.artist}` },
          { property: "og:image", content: loaderData.product.cover },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-display text-4xl mb-4">Track not found</h1>
        <Link to="/store" className="text-gold hover:underline">Back to store</Link>
      </div>
    </div>
  ),
  component: ProductPage,
});

const included = [
  "Full WAV multitrack stems",
  "Click track (4-count + sub-divisions)",
  "Guide / cue track",
  "Lyrics & chord chart (PDF)",
  "Ableton Live session file",
];

function ProductPage() {
  const { product } = Route.useLoaderData();
  const [playing, setPlaying] = useState(false);
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          <div className="space-y-6">
            <div className="relative aspect-square rounded-2xl overflow-hidden shadow-elegant">
              <img src={product.cover} alt={product.title} width={800} height={800} className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-background/95 to-transparent">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="h-14 w-14 rounded-full bg-gradient-gold text-primary-foreground flex items-center justify-center shadow-gold hover:shadow-glow transition-all"
                  >
                    {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
                  </button>
                  <div className="flex-1">
                    <Waveform bars={40} />
                  </div>
                  <span className="font-mono text-xs text-gold">{product.duration}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{product.genre}</p>
              <h1 className="font-display text-5xl md:text-6xl mb-2">{product.title}</h1>
              <p className="text-xl text-muted-foreground">by {product.artist}</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Key", value: product.key },
                { label: "BPM", value: product.bpm },
                { label: "Length", value: product.duration },
              ].map((s) => (
                <div key={s.label} className="rounded-lg bg-surface border border-border p-4">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{s.label}</p>
                  <p className="font-display text-2xl text-gold">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-display text-4xl text-foreground">${product.price}</span>
              <span className="text-xs uppercase tracking-widest text-muted-foreground">USD · single license</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 h-14 px-6 rounded-md bg-gradient-gold text-primary-foreground font-medium shadow-gold hover:shadow-glow transition-all">
                <ShoppingBag className="h-4 w-4" />
                Buy Now · Instant Download
              </button>
              <button className="h-14 w-14 inline-flex items-center justify-center rounded-md border border-border bg-surface hover:border-gold/60 transition-colors">
                <Heart className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="rounded-xl bg-gradient-card border border-border/60 p-6">
              <h3 className="text-sm uppercase tracking-widest text-foreground mb-4 flex items-center gap-2">
                <Download className="h-4 w-4 text-gold" /> What's included
              </h3>
              <ul className="space-y-2.5">
                {included.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-border/50">
        <h2 className="font-display text-3xl md:text-4xl mb-10">You may also like</h2>
        <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
          {related.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <Footer />
    </div>
  );
}
