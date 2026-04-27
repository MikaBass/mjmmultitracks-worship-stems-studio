import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Search, ShoppingBag, User } from "lucide-react";

const nav = [
  { to: "/", label: "Home" },
  { to: "/store", label: "Store" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/50">
      <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm text-muted-foreground hover:text-gold transition-colors"
              activeProps={{ className: "text-gold" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button className="h-10 w-10 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-gold hover:bg-surface transition-colors">
            <Search className="h-4 w-4" />
          </button>
          <button className="h-10 w-10 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-gold hover:bg-surface transition-colors">
            <User className="h-4 w-4" />
          </button>
          <button className="h-10 px-4 inline-flex items-center gap-2 rounded-md bg-surface border border-border text-foreground hover:border-gold/60 transition-colors text-sm">
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="text-gold font-medium">0</span>
          </button>
        </div>
      </div>
    </header>
  );
}
