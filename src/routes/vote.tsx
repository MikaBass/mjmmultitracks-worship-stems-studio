import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChevronUp, Music, Plus, Trophy, Search } from "lucide-react";

export const Route = createFileRoute("/vote")({
  head: () => ({
    meta: [
      { title: "Vote for the Next Multitrack | MJM Music" },
      { name: "description", content: "Help us decide which worship songs to produce next. Vote on song requests and submit your own — most-voted tracks get produced first." },
      { property: "og:title", content: "Vote for the Next Multitrack — MJM Music" },
      { property: "og:description", content: "The community decides what we produce next. Vote and submit songs." },
    ],
  }),
  component: VotePage,
});

type Suggestion = {
  id: string;
  title: string;
  artist: string;
  votes: number;
  submittedBy?: string;
  createdAt: number;
};

const SEED: Suggestion[] = [
  { id: "s1", title: "Goodness of God",     artist: "Bethel Music",        votes: 184, createdAt: Date.now() - 86400000 * 12 },
  { id: "s2", title: "Reckless Love",        artist: "Cory Asbury",         votes: 152, createdAt: Date.now() - 86400000 * 9 },
  { id: "s3", title: "Way Maker",            artist: "Sinach",              votes: 141, createdAt: Date.now() - 86400000 * 20 },
  { id: "s4", title: "Lugar Secreto",        artist: "Gabriela Rocha",      votes: 128, createdAt: Date.now() - 86400000 * 7 },
  { id: "s5", title: "Build My Life",        artist: "Pat Barrett",         votes: 97,  createdAt: Date.now() - 86400000 * 4 },
  { id: "s6", title: "Oceanos",              artist: "Hillsong em Português", votes: 88, createdAt: Date.now() - 86400000 * 30 },
  { id: "s7", title: "Holy Forever",         artist: "Chris Tomlin",        votes: 71,  createdAt: Date.now() - 86400000 * 5 },
  { id: "s8", title: "Same God",             artist: "Elevation Worship",   votes: 64,  createdAt: Date.now() - 86400000 * 2 },
  { id: "s9", title: "Tu Fidelidad",         artist: "Marcos Witt",         votes: 52,  createdAt: Date.now() - 86400000 * 18 },
  { id: "s10", title: "Gratidão",            artist: "Isadora Pompeo",      votes: 41,  createdAt: Date.now() - 86400000 * 1 },
];

const STORAGE_KEY = "mjm.vote.v1";
const VOTED_KEY = "mjm.voted.v1";

function loadList(): Suggestion[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as Suggestion[];
    return Array.isArray(parsed) && parsed.length ? parsed : SEED;
  } catch {
    return SEED;
  }
}
function loadVoted(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(VOTED_KEY) || "{}");
  } catch {
    return {};
  }
}

function VotePage() {
  const [list, setList] = useState<Suggestion[]>(SEED);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const router = useRouter();

  useEffect(() => {
    setList(loadList());
    setVoted(loadVoted());
  }, []);

  function persist(next: Suggestion[]) {
    setList(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* noop */ }
  }
  function persistVoted(next: Record<string, boolean>) {
    setVoted(next);
    try { localStorage.setItem(VOTED_KEY, JSON.stringify(next)); } catch { /* noop */ }
  }

  function vote(id: string) {
    if (voted[id]) {
      // toggle off (un-vote)
      persist(list.map((s) => (s.id === id ? { ...s, votes: Math.max(0, s.votes - 1) } : s)));
      const { [id]: _, ...rest } = voted;
      persistVoted(rest);
    } else {
      persist(list.map((s) => (s.id === id ? { ...s, votes: s.votes + 1 } : s)));
      persistVoted({ ...voted, [id]: true });
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    const a = artist.trim();
    if (!t || !a) return;
    const id = `u-${Date.now()}`;
    const next: Suggestion[] = [
      ...list,
      { id, title: t, artist: a, votes: 1, createdAt: Date.now() },
    ];
    persist(next);
    persistVoted({ ...voted, [id]: true });
    setTitle("");
    setArtist("");
    router.invalidate();
  }

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? list.filter((s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q))
      : list;
    return [...filtered].sort((a, b) => b.votes - a.votes || b.createdAt - a.createdAt);
  }, [list, query]);

  const totalVotes = list.reduce((sum, s) => sum + s.votes, 0);
  const top = sorted[0];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="border-b border-border/50 bg-gradient-card">
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:py-20">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="h-4 w-4 text-gold" />
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Community Picks</span>
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-black tracking-tight mb-4">
            Vote on the next multitrack we produce
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
            The most-voted songs go into production first. Vote for your favorites or submit a new one — your church, your call.
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-sm">
            <div><span className="font-display text-2xl text-gold font-bold">{list.length}</span><span className="text-muted-foreground ml-2">songs</span></div>
            <div><span className="font-display text-2xl text-gold font-bold">{totalVotes.toLocaleString()}</span><span className="text-muted-foreground ml-2">votes</span></div>
            {top && <div className="text-muted-foreground">Leading: <span className="text-foreground font-medium">{top.title}</span> · <span className="text-gold">{top.votes} votes</span></div>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 py-12 grid lg:grid-cols-[1fr_360px] gap-10">
        {/* Ranked list */}
        <div>
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <h2 className="font-display text-2xl font-bold">Ranking</h2>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search songs or artists"
                className="w-full h-10 pl-10 pr-4 rounded-full bg-surface border border-border/80 focus:border-gold focus:outline-none text-sm"
              />
            </div>
          </div>

          <ol className="space-y-2">
            {sorted.map((s, i) => {
              const isVoted = !!voted[s.id];
              const isTop3 = i < 3;
              return (
                <li
                  key={s.id}
                  className={`group flex items-center gap-4 p-3 md:p-4 rounded-xl border transition-all ${
                    isTop3 ? "bg-gradient-card border-gold/40" : "bg-surface border-border/50 hover:border-gold/40"
                  }`}
                >
                  <div className={`shrink-0 w-10 text-center font-display text-2xl font-black ${
                    i === 0 ? "text-gold" : i < 3 ? "text-foreground" : "text-muted-foreground"
                  }`}>
                    {i + 1}
                  </div>
                  <div className="h-11 w-11 rounded-lg bg-background flex items-center justify-center shrink-0 border border-border/50">
                    <Music className="h-4 w-4 text-gold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm md:text-base text-foreground truncate">{s.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{s.artist}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-xl font-bold text-foreground tabular-nums">{s.votes}</p>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground">votes</p>
                  </div>
                  <button
                    onClick={() => vote(s.id)}
                    aria-pressed={isVoted}
                    aria-label={isVoted ? `Remove vote from ${s.title}` : `Vote for ${s.title}`}
                    className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full font-bold text-xs uppercase tracking-wider transition-all ${
                      isVoted
                        ? "bg-gold text-primary-foreground shadow-glow"
                        : "bg-background border border-border hover:border-gold hover:text-gold text-foreground"
                    }`}
                  >
                    <ChevronUp className={`h-4 w-4 ${isVoted ? "" : "group-hover:-translate-y-0.5 transition-transform"}`} />
                    {isVoted ? "Voted" : "Vote"}
                  </button>
                </li>
              );
            })}
            {sorted.length === 0 && (
              <li className="p-10 text-center text-muted-foreground border border-border/50 rounded-xl">
                No songs match your search.
              </li>
            )}
          </ol>
        </div>

        {/* Submit form */}
        <aside className="lg:sticky lg:top-32 self-start">
          <div className="rounded-xl border border-border/60 bg-gradient-card p-6">
            <div className="flex items-center gap-2 mb-1">
              <Plus className="h-4 w-4 text-gold" />
              <h3 className="font-display text-lg font-bold">Suggest a song</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-5">
              Don't see what you need? Add it — your submission starts with 1 vote.
            </p>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold block mb-1.5">Song title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={120}
                  placeholder="e.g. Goodness of God"
                  className="w-full h-10 px-3 rounded-md bg-background border border-border focus:border-gold focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold block mb-1.5">Artist</label>
                <input
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  required
                  maxLength={120}
                  placeholder="e.g. Bethel Music"
                  className="w-full h-10 px-3 rounded-md bg-background border border-border focus:border-gold focus:outline-none text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-md bg-gradient-gold text-primary-foreground font-bold text-sm uppercase tracking-wider shadow-gold hover:shadow-glow transition-all"
              >
                Submit & Vote
              </button>
            </form>
            <p className="text-[10px] text-muted-foreground mt-4 leading-relaxed">
              One vote per song per browser. Top 5 songs each month enter our production schedule.
            </p>
          </div>
        </aside>
      </section>

      <Footer />
    </div>
  );
}
