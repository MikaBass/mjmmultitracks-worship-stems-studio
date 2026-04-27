export function Waveform({ bars = 32, className = "" }: { bars?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-[3px] h-8 ${className}`}>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="wave-bar w-[2px] bg-gold rounded-full"
          style={{
            height: `${30 + Math.sin(i * 0.5) * 50 + Math.random() * 20}%`,
            animationDelay: `${i * 0.05}s`,
            animationDuration: `${1 + Math.random() * 0.8}s`,
          }}
        />
      ))}
    </div>
  );
}
