import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Headphones } from "lucide-react";

type Stem = {
  id: string;
  name: string;
  color: string;
  // synth config
  type: OscillatorType;
  freqMul: number; // multiplier of root freq
  pattern: number[]; // 16th note pattern (0/1)
  gain: number;
};

const STEMS: Stem[] = [
  { id: "drums",   name: "Drums",      color: "oklch(0.72 0.20 240)", type: "square",   freqMul: 0.25, pattern: [1,0,0,0,1,0,1,0,1,0,0,0,1,0,1,1], gain: 0.18 },
  { id: "bass",    name: "Bass",       color: "oklch(0.65 0.22 260)", type: "sawtooth", freqMul: 0.5,  pattern: [1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0], gain: 0.12 },
  { id: "keys",    name: "Keys / Pad", color: "oklch(0.78 0.18 220)", type: "triangle", freqMul: 1,    pattern: [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0], gain: 0.10 },
  { id: "guitar",  name: "Electric",   color: "oklch(0.70 0.22 200)", type: "sawtooth", freqMul: 2,    pattern: [0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0], gain: 0.08 },
  { id: "vocals",  name: "Vocals",     color: "oklch(0.82 0.20 280)", type: "sine",     freqMul: 3,    pattern: [1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0], gain: 0.09 },
  { id: "click",   name: "Click",      color: "oklch(0.85 0.05 240)", type: "square",   freqMul: 8,    pattern: [1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0], gain: 0.05 },
];

// Map musical keys to root frequency (Hz)
const KEY_FREQ: Record<string, number> = {
  C: 130.81, "C#": 138.59, D: 146.83, "D#": 155.56, E: 164.81, F: 174.61,
  "F#": 185.00, G: 196.00, "G#": 207.65, A: 220.00, "A#": 233.08, B: 246.94,
};
function rootFreq(key: string) {
  const k = key.replace("m", "").trim();
  return KEY_FREQ[k] ?? 196.0;
}

const PREVIEW_SECONDS = 30;

export function StemPlayer({ songKey, bpm }: { songKey: string; bpm: number }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState<Record<string, boolean>>({});
  const [solo, setSolo] = useState<string | null>(null);
  const [progress, setProgress] = useState(0); // 0..1
  const [activeStep, setActiveStep] = useState(-1);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const stopFnRef = useRef<(() => void) | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      stopFnRef.current?.();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ctxRef.current?.close();
    };
  }, []);

  function audibleStems(): Stem[] {
    if (solo) return STEMS.filter((s) => s.id === solo);
    return STEMS.filter((s) => !muted[s.id]);
  }

  function start() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = ctxRef.current ?? new AC();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    masterRef.current = master;

    const root = rootFreq(songKey);
    const sixteenth = 60 / bpm / 4; // seconds
    const stepsTotal = Math.floor(PREVIEW_SECONDS / sixteenth);
    const stems = audibleStems();
    const startAt = ctx.currentTime + 0.05;
    startTimeRef.current = startAt;

    const sources: { osc: OscillatorNode; gain: GainNode }[] = [];

    for (let step = 0; step < stepsTotal; step++) {
      const t = startAt + step * sixteenth;
      const idx = step % 16;
      stems.forEach((s) => {
        if (s.pattern[idx] !== 1) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = s.type;
        osc.frequency.value = root * s.freqMul;
        // envelope
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(s.gain, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + sixteenth * 0.9);
        osc.connect(g).connect(master);
        osc.start(t);
        osc.stop(t + sixteenth);
        sources.push({ osc, gain: g });
      });
    }

    // fade out at end
    master.gain.setValueAtTime(0.9, startAt + PREVIEW_SECONDS - 1.5);
    master.gain.linearRampToValueAtTime(0, startAt + PREVIEW_SECONDS);

    setPlaying(true);

    const tick = () => {
      const now = ctx.currentTime;
      const elapsed = now - startTimeRef.current;
      const p = Math.min(1, Math.max(0, elapsed / PREVIEW_SECONDS));
      setProgress(p);
      setActiveStep(Math.floor(elapsed / sixteenth) % 16);
      if (p >= 1) {
        stop();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    stopFnRef.current = () => {
      sources.forEach((s) => {
        try { s.osc.stop(); } catch { /* noop */ }
      });
      try { master.disconnect(); } catch { /* noop */ }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setPlaying(false);
      setProgress(0);
      setActiveStep(-1);
    };
  }

  function stop() {
    stopFnRef.current?.();
    stopFnRef.current = null;
  }

  function toggle() {
    if (playing) stop();
    else start();
  }

  function toggleMute(id: string) {
    setMuted((m) => ({ ...m, [id]: !m[id] }));
    if (playing) {
      stop();
      // restart with new mix on next tick
      setTimeout(start, 50);
    }
  }
  function toggleSolo(id: string) {
    setSolo((s) => (s === id ? null : id));
    if (playing) {
      stop();
      setTimeout(start, 50);
    }
  }

  const remaining = Math.max(0, Math.ceil(PREVIEW_SECONDS - progress * PREVIEW_SECONDS));

  return (
    <div className="rounded-xl border border-border/60 bg-gradient-card overflow-hidden">
      <div className="flex items-center gap-4 p-4 border-b border-border/50">
        <button
          onClick={toggle}
          className="h-12 w-12 rounded-full bg-gradient-gold text-primary-foreground flex items-center justify-center shadow-glow hover:scale-105 transition-transform shrink-0"
          aria-label={playing ? "Pause preview" : "Play preview"}
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs uppercase tracking-widest text-gold font-bold">Multitrack Preview</p>
            <span className="font-mono text-[11px] text-muted-foreground">
              0:{String(Math.floor(progress * PREVIEW_SECONDS)).padStart(2, "0")} / 0:{PREVIEW_SECONDS}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-surface overflow-hidden">
            <div
              className="h-full bg-gradient-gold transition-[width] duration-100"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5">
            {playing ? `${remaining}s preview · stems playing together` : "30-second preview · all stems combined"}
          </p>
        </div>
      </div>

      <div className="divide-y divide-border/40">
        {STEMS.map((s) => {
          const isMuted = !!muted[s.id];
          const isSolo = solo === s.id;
          const audible = (solo ? isSolo : !isMuted) && playing;
          return (
            <div key={s.id} className="flex items-center gap-3 px-4 py-2.5">
              <button
                onClick={() => toggleMute(s.id)}
                className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
                aria-label={isMuted ? `Unmute ${s.name}` : `Mute ${s.name}`}
              >
                {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={() => toggleSolo(s.id)}
                className={`h-6 px-2 rounded text-[10px] font-bold tracking-wider transition-colors ${
                  isSolo ? "bg-gold text-primary-foreground" : "bg-surface text-muted-foreground hover:text-foreground"
                }`}
                aria-label={`Solo ${s.name}`}
              >
                <Headphones className="h-3 w-3" />
              </button>
              <span className={`text-xs font-medium w-24 truncate ${isMuted && !isSolo ? "text-muted-foreground/50 line-through" : "text-foreground"}`}>
                {s.name}
              </span>
              <div className="flex-1 flex items-center gap-[2px] h-6">
                {Array.from({ length: 32 }).map((_, i) => {
                  const seed = (i * 7 + s.id.length * 13) % 100;
                  const baseH = 20 + seed * 0.6;
                  const stepIdx = i % 16;
                  const isHit = s.pattern[stepIdx] === 1;
                  const isActive = audible && activeStep === stepIdx && isHit;
                  return (
                    <span
                      key={i}
                      className="flex-1 rounded-full transition-all duration-100"
                      style={{
                        height: `${isActive ? baseH + 30 : baseH}%`,
                        background: audible ? s.color : "oklch(0.3 0.02 250)",
                        opacity: audible ? (isActive ? 1 : 0.55) : 0.25,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
