'use client';

import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { CountdownFace } from '@/components/countdown-face';
import { useClockSound } from '@/hooks/use-clock-sound';
import { useNow } from '@/hooks/use-now';
import { fromQuery, newYear } from '@/lib/countdown';
import { remaining } from '@/lib/remaining';

export function CountdownEmbed({ backdrop }: { backdrop: ReactNode }) {
  const linked = fromQuery(new URLSearchParams(useSearchParams().toString()));
  const now = useNow();
  const countdown = linked ?? (now === null ? null : newYear(now));

  const left =
    countdown && now !== null ? remaining(countdown.moment, now) : null;
  const secondsLeft =
    countdown && now !== null ? Math.max(0, countdown.moment - now) : null;

  const [soundOn, setSoundOn, unlockSound] = useClockSound(secondsLeft);

  return (
    <main
      data-theme={countdown?.theme ?? 'green'}
      onClick={unlockSound}
      className="relative flex min-h-dvh flex-col overflow-hidden"
    >
      {backdrop}
      <CountdownFace
        text={secondsLeft === 0 ? countdown?.endMessage : countdown?.headline}
        left={left}
      />
      {/* Invisible and frame-wide: a click unblocks sound, and keyboard users can reach it too */}
      <button
        type="button"
        aria-label="Sound"
        aria-pressed={soundOn}
        onClick={() => setSoundOn(!soundOn)}
        className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--accent)]"
      />
    </main>
  );
}
