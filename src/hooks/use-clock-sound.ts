import { useEffect, useRef, useState } from 'react';
import { createClockSound } from '@/lib/sound';

export function useClockSound(secondsLeft: number | null) {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<{
    context: AudioContext;
    sound: ReturnType<typeof createClockSound>;
  } | null>(null);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = secondsLeft;
    const sound = audio.current?.sound;
    if (!enabled || !sound || secondsLeft === null) return;
    if (before === secondsLeft) return;

    if (secondsLeft > 10) sound.tick(secondsLeft);
    else if (secondsLeft > 0) sound.hit(secondsLeft);
    // * Only a Zero we watched arrive gets the boom, not an old link opened late
    else if (before !== null && before > 0 && before <= 2) sound.boom();
  }, [enabled, secondsLeft]);

  // * Browsers only let audio start from a click, so this runs in the press handler
  const toggle = (next: boolean) => {
    if (next) {
      if (!audio.current) {
        const context = new AudioContext();
        audio.current = { context, sound: createClockSound(context) };
      }
      void audio.current.context.resume();
    }
    setEnabled(next);
  };

  return [enabled, toggle] as const;
}
