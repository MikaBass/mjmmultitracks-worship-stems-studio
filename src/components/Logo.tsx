export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative h-9 w-9 rounded-md bg-gradient-gold flex items-center justify-center shadow-gold">
        <span className="font-display text-lg font-bold text-primary-foreground">M</span>
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-lg tracking-tight text-foreground">MJM Music</span>
        <span className="text-[10px] uppercase tracking-[0.25em] text-gold/80">Worship Multitracks</span>
      </div>
    </div>
  );
}
