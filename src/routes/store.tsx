import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/products";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/store")({
  head: () => ({
    meta: [
      { title: "Store — Worship Multitracks Catalog | MJM Music" },
      { name: "description", content: "Browse premium worship multitracks, stems, click & guide tracks. Filter by artist, key, BPM, genre and language. Instant download." },
      { property: "og:title", content: "MJM Music Store — Worship Multitracks" },
      { property: "og:description", content: "Browse our full catalog of professional worship multitracks." },
    ],
  }),
  component: StorePage,
});

const allKeys = ["All", "C", "D", "E", "G", "A", "Bm", "F#m"];
const allGenres = ["All", "Worship", "Contemporary", "Gospel", "Adoración", "Spontaneous"];
const allLanguages = ["All", "English", "Português", "Español"];

function StorePage() {
  const [query, setQuery] = useState("");
  const [key, setKey] = useState("All");
  const [genre, setGenre] = useState("All");
  const [lang, setLang] = useState("All");
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (query && !`${p.title} ${p.artist}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (key !== "All" && p.key !== key) return false;
      if (genre !== "All" && p.genre !== genre) return false;
      if (lang !== "All" && p.language !== lang) return false;
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "bpm") list = [...list].sort((a, b) => a.bpm - b.bpm);
    return list;
  }, [query, key, genre, lang, sort]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="border-b border-border/50">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Catalog</p>
          <h1 className="font-display text-5xl md:text-6xl mb-4">The Store</h1>
          <p className="text-muted-foreground max-w-2xl">
            Every track is mixed, mastered and stem-prepared for live worship environments.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid lg:grid-cols-[260px_1fr] gap-10">
          {/* Filters */}
          <aside className="space-y-8">
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search songs, artists..."
                  className="w-full h-11 pl-10 pr-3 rounded-md bg-surface border border-border focus:border-gold focus:outline-none text-sm"
                />
              </div>
            </div>

            <FilterGroup label="Key" options={allKeys} value={key} onChange={setKey} />
            <FilterGroup label="Genre" options={allGenres} value={genre} onChange={setGenre} />
            <FilterGroup label="Language" options={allLanguages} value={lang} onChange={setLang} />
          </aside>

          {/* Grid */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                <span className="text-gold font-mono">{filtered.length}</span> tracks
              </p>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-10 px-3 rounded-md bg-surface border border-border text-sm focus:border-gold focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="bpm">BPM</option>
                </select>
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="text-center py-24 text-muted-foreground">No tracks match your filters.</div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FilterGroup({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <h3 className="text-xs uppercase tracking-widest text-foreground mb-3">{label}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onChange(o)}
            className={`px-3 h-8 rounded-full text-xs border transition-colors ${
              value === o
                ? "bg-gold text-primary-foreground border-gold"
                : "bg-surface border-border text-muted-foreground hover:border-gold/50 hover:text-foreground"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
