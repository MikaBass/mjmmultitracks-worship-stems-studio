import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Instagram, Youtube, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-surface/40 mt-32">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2 space-y-4">
          <Logo />
          <p className="text-sm text-muted-foreground max-w-sm">
            Premium worship multitracks, stems and production services crafted to help the global Church
            sing with excellence.
          </p>
          <div className="flex gap-2 pt-2">
            {[Instagram, Youtube, Mail].map((Icon, i) => (
              <a key={i} href="#" className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-border text-muted-foreground hover:text-gold hover:border-gold/60 transition-colors">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-foreground mb-4 uppercase tracking-wider">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/store" className="hover:text-gold">Catalog</Link></li>
            <li><Link to="/services" className="hover:text-gold">Services</Link></li>
            <li><Link to="/about" className="hover:text-gold">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-medium text-foreground mb-4 uppercase tracking-wider">Support</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-gold">Help Center</a></li>
            <li><a href="#" className="hover:text-gold">License Terms</a></li>
            <li><a href="#" className="hover:text-gold">Refunds</a></li>
            <li><a href="#" className="hover:text-gold">Compatibility</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/50">
        <div className="mx-auto max-w-7xl px-6 py-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} MJM Music. All rights reserved.</p>
          <p>Made for the worshipping Church.</p>
        </div>
      </div>
    </footer>
  );
}
