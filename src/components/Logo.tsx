export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative h-8 w-8 rounded-md bg-gradient-gold flex items-center justify-center shadow-gold">
        <span className="font-sans text-base font-black text-primary-foreground">M</span>
      </div>
      <span className="font-sans text-lg font-extrabold tracking-tight text-foreground">
        MJM<span className="text-gold">Music</span>
      </span>
    </div>
  );
}
