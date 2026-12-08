"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  poster: string;
  label: string;
  /**
   * Bloc actif (version ordinateur, étapes superposées). Si absent, la vidéo
   * se lance dès qu'elle est visible à l'écran (version mobile).
   */
  active?: boolean;
  className?: string;
};

/**
 * Vidéo d'illustration d'une étape : muette et en boucle par défaut, avec un
 * bouton pour activer le son. Lecture seulement quand le bloc est visible.
 * Si l'utilisateur réduit les animations, pas de lecture automatique :
 * les commandes du lecteur sont affichées à la place.
 */
export default function StepVideo({
  src,
  poster,
  label,
  active,
  className,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [muted, setMuted] = useState(true);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const shouldPlay = !reduce && inView && active !== false;

  useEffect(() => {
    const video = ref.current;
    if (!video || reduce) return;
    if (shouldPlay) {
      video.play().catch(() => {});
    } else {
      video.pause();
      // On recoupe le son quand on quitte le bloc, pour ne pas surprendre.
      video.muted = true;
      setMuted(true);
    }
  }, [shouldPlay, reduce]);

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (video.paused) video.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={label}
        muted
        loop
        playsInline
        preload="metadata"
        controls={reduce}
        className={cn("absolute inset-0 h-full w-full object-cover", className)}
      />
      {!reduce && active !== false && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? "Activer le son de la vidéo" : "Couper le son de la vidéo"}
          aria-pressed={!muted}
          className="absolute bottom-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-cream/90 text-forest shadow-soft backdrop-blur transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}
    </>
  );
}
