import { useEffect, useRef, useState } from 'react';
import { createClockSound } from '@/lib/sound';

export function useClockSound(secondsLeft: number | null) {
  const [enabled, setEnabled] = useState(true);
  const audio = useRef<{
    context: AudioContext;
    sound: ReturnType<typeof createClockSound>;
  } | null>(null);
  const previous = useRef<number | null>(null);
  const clicked = useRef(false);
  const [status, setStatus] = useState<
    'unknown' | 'playing' | 'blocked' | 'unlocked'
  >('unknown');

  useEffect(() => {
    const context = new AudioContext();
    audio.current = { context, sound: createClockSound(context) };

    const onState = () => {
      if (context.state !== 'running') return;
      // * Audio that starts late, after we called it blocked, unlocks without a click
      setStatus(now => {
        if (now === 'unknown') return 'playing';
        return now === 'blocked' ? 'unlocked' : now;
      });
    };
    context.addEventListener('statechange', onState);
    // ? No browser says outright that it blocked audio, so not running after a moment counts
    const timer = setTimeout(() => {
      setStatus(now => {
        if (now !== 'unknown') return now;
        return context.state === 'running' ? 'playing' : 'blocked';
      });
    }, 300);

    return () => {
      clearTimeout(timer);
      context.removeEventListener('statechange', onState);
      void context.close();
    };
  }, []);

  useEffect(() => {
    const before = previous.current;
    previous.current = secondsLeft;
    if (!enabled || !audio.current || secondsLeft === null) return;
    const { context, sound } = audio.current;
    // ! A blocked context has a frozen clock: sounds scheduled now would all play at once later
    if (context.state !== 'running') return;
    if (before === secondsLeft) return;

    if (secondsLeft > 10) sound.tick(secondsLeft);
    else if (secondsLeft > 0) sound.hit(secondsLeft);
    // * Only a Zero we watched arrive gets the boom, not an old link opened late
    else if (before !== null && before > 0 && before <= 2) sound.boom();
  }, [enabled, secondsLeft]);

  // * Browsers may block audio until a click, so `unlock` must run inside a click handler
  const unlock = () => {
    clicked.current = true;
    setStatus(now => (now === 'playing' ? now : 'unlocked'));
    void audio.current?.context.resume();
  };

  const toggle = (next: boolean) => {
    // * A first click on Sound while audio is blocked asks to hear it, not to mute it
    const blocked =
      !clicked.current && audio.current?.context.state !== 'running';
    if (!next && blocked) return;
    setEnabled(next);
  };

  return [enabled, toggle, unlock, status] as const;
}
