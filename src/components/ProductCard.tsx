import { Link } from "@tanstack/react-router";
import { Play, Heart } from "lucide-react";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group relative">
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        className="block rounded-lg overflow-hidden bg-surface border border-border/40 hover:border-gold/60 transition-all duration-300"
      >
        <div className="relative aspect-square overflow-hidden">
          <img
            src={product.cover}
            alt={`${product.title} by ${product.artist}`}
            loading="lazy"
            width={600}
            height={600}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors" />

          {/* Play */}
          <button
            aria-label="Preview"
            className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-gold text-primary-foreground flex items-center justify-center shadow-glow opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300"
          >
            <Play className="h-6 w-6 fill-current ml-0.5" />
          </button>

          {/* Heart */}
          <button
            aria-label="Wishlist"
            onClick={(e) => e.preventDefault()}
            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/70 backdrop-blur flex items-center justify-center text-muted-foreground hover:text-gold opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Heart className="h-4 w-4" />
          </button>

          {/* Format badge */}
          <div className="absolute top-2 left-2">
            <span className="px-2 py-0.5 rounded text-[9px] font-bold tracking-widest bg-gold text-primary-foreground">
              MULTITRACK
            </span>
          </div>
        </div>

        <div className="p-3 space-y-1">
          <h3 className="font-sans text-sm font-bold text-foreground truncate group-hover:text-gold transition-colors">
            {product.title}
          </h3>
          <p className="text-xs text-muted-foreground truncate">{product.artist}</p>
          <div className="flex items-center justify-between pt-1.5 border-t border-border/40 mt-2">
            <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground uppercase">
              <span><span className="text-gold">{product.key}</span></span>
              <span className="text-border">·</span>
              <span>{product.bpm} BPM</span>
            </div>
            <span className="text-sm font-bold text-foreground">${product.price}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
