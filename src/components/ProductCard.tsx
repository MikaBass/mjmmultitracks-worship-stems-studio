import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      className="group block rounded-xl overflow-hidden bg-gradient-card border border-border/60 hover:border-gold/50 transition-all duration-500 hover:shadow-gold hover:-translate-y-1"
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.cover}
          alt={`${product.title} by ${product.artist}`}
          loading="lazy"
          width={800}
          height={800}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80" />
        <button
          aria-label="Preview"
          className="absolute bottom-4 right-4 h-12 w-12 rounded-full bg-gradient-gold text-primary-foreground flex items-center justify-center shadow-gold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all"
        >
          <Play className="h-5 w-5 fill-current ml-0.5" />
        </button>
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-background/70 backdrop-blur text-[10px] font-mono uppercase tracking-wider text-gold border border-gold/30">
            {product.key} · {product.bpm}
          </span>
        </div>
      </div>
      <div className="p-5 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl text-foreground truncate group-hover:text-gold transition-colors">
              {product.title}
            </h3>
            <p className="text-sm text-muted-foreground truncate">{product.artist}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-lg font-medium text-gold">${product.price}</span>
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-muted-foreground uppercase tracking-wider">{product.genre}</span>
          <span className="text-[11px] text-muted-foreground font-mono">{product.duration}</span>
        </div>
      </div>
    </Link>
  );
}
