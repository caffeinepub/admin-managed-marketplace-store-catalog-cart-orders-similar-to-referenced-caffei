import { useEffect, useRef } from 'react';
import type { Product } from '../../backend';

export function useHoverAudio(product: Product, isHovering: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!product.audio) return;

    if (isHovering) {
      if (!audioRef.current) {
        audioRef.current = new Audio(product.audio.getDirectURL());
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(err => {
        console.error('Audio playback failed:', err);
      });
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [isHovering, product.audio]);
}
