import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Search, ShoppingBag, User, Heart, Menu } from "lucide-react";

const nav = [
  { to: "/store", label: "Songs" },
  { to: "/store", label: "Albums" },
  { to: "/store", label: "Artists" },
  { to: "/vote", label: "Vote" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/orders", label: "Meus pedidos" },
  { to: "/support", label: "Suporte" },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/85 border-b border-border/60">
      {/* Top bar */}
      <div className="border-b border-border/40">
        <div className="mx-auto max-w-[1400px] px-4 md:px-6 h-14 flex items-center gap-4">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          {/* Search */}
          <div className="flex-1 max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search songs, artists, albums..."
                className="w-full h-10 pl-10 pr-4 rounded-full bg-surface border border-border/80 focus:border-gold focus:outline-none text-sm text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:text-gold hover:bg-surface transition-colors">
              <Heart className="h-4 w-4" />
            </button>
            <Link to="/auth" className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:text-gold hover:bg-surface transition-colors" aria-label="Account">
              <User className="h-4 w-4" />
            </Link>
            <button className="h-9 px-3 inline-flex items-center gap-1.5 rounded-md hover:bg-surface text-foreground transition-colors text-sm">
              <ShoppingBag className="h-4 w-4 text-gold" />
              <span className="font-medium">0</span>
            </button>
            <button className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-md text-muted-foreground">
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="hidden md:block">
        <div className="mx-auto max-w-[1400px] px-6 h-11 flex items-center gap-8">
          {nav.map((n, i) => (
            <Link
              key={i}
              to={n.to}
              className="text-[13px] font-medium uppercase tracking-wider text-muted-foreground hover:text-gold transition-colors"
            >
              {n.label}
            </Link>
          ))}
          <div className="ml-auto flex items-center gap-6">
            <Link to="/store" className="text-[13px] font-medium uppercase tracking-wider text-gold">
              New Releases
            </Link>
            <Link to="/store" className="text-[13px] font-medium uppercase tracking-wider text-muted-foreground hover:text-gold">
              Top 100
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
