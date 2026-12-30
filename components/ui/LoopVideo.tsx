"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Animation muette en boucle. Le fichier n'est chargé et lu que lorsqu'elle est à l'écran,
 * jamais toute seule si le visiteur a demandé moins d'animations, et elle peut être mise en pause.
 */
export default function LoopVideo({ src, poster, label, className = "" }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wanted = useRef(true); // faux dès que le visiteur met en pause
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    wanted.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && wanted.current) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    wanted.current = video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className={`relative aspect-video overflow-hidden rounded-3xl border border-line bg-white ${className}`}>
      <video ref={ref} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="h-full w-full object-cover" />
      <button type="button" onClick={toggle} aria-label={playing ? "Mettre l'animation en pause" : "Lire l'animation"}
        className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-night/80 text-white transition-colors hover:bg-charge">
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
