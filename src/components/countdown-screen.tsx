'use client';

import { Button } from '@ui-sdk/react/button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { Toggle } from '@ui-sdk/react/toggle';
import { CodeXml, Link2, Maximize, Volume2, VolumeX, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Clock } from '@/components/clock';
import { Editor } from '@/components/editor';
import { StartDoors } from '@/components/start-doors';
import { useClockSound } from '@/hooks/use-clock-sound';
import { useFullScreen } from '@/hooks/use-full-screen';
import { useNow } from '@/hooks/use-now';
import { remember, useRemembered } from '@/hooks/use-remembered';
import { fromQuery, toQuery, type Countdown } from '@/lib/countdown';
import { remaining } from '@/lib/remaining';

const REPOSITORY = 'https://github.com/NAK110/doomday-countdown';

// * Looks a day back so the default shows its End Message all of 1 January before moving on a year
function newYear(now: number): Countdown {
  const year = new Date((now - 86400) * 1000).getFullYear() + 1;
  return {
    headline: 'New Year is coming',
    endMessage: 'Happy New Year',
    moment: new Date(year, 0, 1).getTime() / 1000,
    theme: 'green',
  };
}

export function CountdownScreen({ backdrop }: { backdrop: ReactNode }) {
  const linked = fromQuery(new URLSearchParams(useSearchParams().toString()));
  const remembered = useRemembered();
  const own = remembered ? fromQuery(new URLSearchParams(remembered)) : null;
  const now = useNow();
  const countdown = linked ?? own ?? (now === null ? null : newYear(now));

  const left =
    countdown && now !== null ? remaining(countdown.moment, now) : null;
  const secondsLeft =
    countdown && now !== null ? Math.max(0, countdown.moment - now) : null;
  const atZero = secondsLeft === 0;
  // * Someone else's countdown before Zero is a surprise: hide its End Message, open it behind doors
  const surprise =
    linked !== null &&
    !atZero &&
    (own === null || toQuery(own) !== toQuery(linked));

  const [soundOn, setSoundOn, unlockSound, soundStatus] =
    useClockSound(secondsLeft);
  const doors =
    !surprise || soundStatus === 'playing'
      ? null
      : soundStatus === 'unknown'
        ? 'waiting'
        : soundStatus === 'blocked'
          ? 'closed'
          : 'open';
  const covered = doors === 'waiting' || doors === 'closed';
  const fullScreen = useFullScreen();
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const start = (next: Countdown) => {
    const query = toQuery(next);
    remember(query);
    window.history.pushState(null, '', `?${query}`);
    setEditing(false);
  };

  const copy = async (query: string) => {
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(query);
    } catch {
      // ? Clipboard blocked: putting the link in the address bar lets the person copy it
      window.history.replaceState(null, '', url);
    }
  };

  const text = atZero ? countdown?.endMessage : countdown?.headline;

  return (
    <main
      data-theme={countdown?.theme ?? 'green'}
      onClick={unlockSound}
      className="relative flex min-h-dvh flex-col overflow-hidden"
    >
      {backdrop}
      {doors && (
        <StartDoors headline={countdown?.headline ?? ''} state={doors} />
      )}

      <div
        inert={covered}
        className={`absolute inset-x-0 top-0 z-10 flex flex-wrap justify-end gap-2 p-3 sm:p-5 ${
          fullScreen.active
            ? 'opacity-0 transition-opacity focus-within:opacity-100 hover:opacity-100'
            : ''
        }`}
      >
        <Button
          render={<a href={REPOSITORY} target="_blank" rel="noreferrer" />}
        >
          <CodeXml aria-hidden />
          <span className="max-sm:sr-only">GitHub</span>
        </Button>
        <Toggle pressed={soundOn} onPressedChange={setSoundOn}>
          {soundOn ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
          <span className="max-sm:sr-only">Sound</span>
        </Toggle>
        {countdown && (
          <Button onClick={() => copy(toQuery(countdown))}>
            <Link2 aria-hidden />
            <span className="max-sm:sr-only">
              {copied === toQuery(countdown) ? 'Link copied' : 'Copy link'}
            </span>
          </Button>
        )}
        {fullScreen.supported && (
          <Button onClick={fullScreen.toggle}>
            <Maximize aria-hidden />
            <span className="max-sm:sr-only">Full screen</span>
          </Button>
        )}
        {countdown && (
          <Drawer side="right" open={editing} onOpenChange={setEditing}>
            <DrawerTrigger data-variant="solid">
              {own ? 'Edit' : 'Create yours'}
            </DrawerTrigger>
            <DrawerBackdrop />
            <DrawerContent>
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
                <div className="flex items-center justify-between gap-4">
                  <DrawerTitle>Your countdown</DrawerTitle>
                  <DrawerClose aria-label="Close">
                    <X aria-hidden />
                  </DrawerClose>
                </div>
                <DrawerDescription>
                  Starting makes a new link. Links you already sent stay as they
                  were.
                </DrawerDescription>
                <Editor
                  initial={
                    surprise ? { ...countdown, endMessage: '' } : countdown
                  }
                  onStart={start}
                />
              </div>
            </DrawerContent>
          </Drawer>
        )}
      </div>

      <div
        inert={covered}
        className="glow relative mt-auto flex flex-col items-center gap-5 px-3 pb-[14vh] text-center sm:gap-7"
      >
        <h1 className="min-h-[1.3em] max-w-4xl text-[clamp(1.3rem,4vw,2.75rem)] leading-snug font-semibold tracking-[0.04em] text-balance break-words uppercase">
          {text}
        </h1>
        <Clock left={left} />
      </div>
    </main>
  );
}
