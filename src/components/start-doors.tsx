import { Button } from '@ui-sdk/react/button';

export function StartDoors({
  headline,
  state,
}: {
  headline: string;
  state: 'waiting' | 'closed' | 'open';
}) {
  // * Plain dark while we learn whether sound is blocked, so the countdown never shows early
  if (state === 'waiting') {
    return <div className="absolute inset-0 z-20 bg-[#020503]" />;
  }

  const open = state === 'open';
  const door =
    'absolute inset-y-0 w-1/2 bg-[oklch(0.13_0.03_var(--hue))] p-[3vw] transition-[transform,opacity] duration-[900ms,300ms] delay-[0ms,600ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:delay-0 motion-reduce:duration-300';
  const panel =
    'h-full border-2 border-[var(--accent)]/40 outline-1 -outline-offset-[1.2rem] outline-[var(--accent)]/25';

  return (
    <>
      <div
        aria-hidden
        className={`absolute inset-0 z-20 perspective-[1800px] transition-[visibility] duration-900 ${open ? 'pointer-events-none invisible' : ''}`}
      >
        <div
          className={`${door} left-0 origin-left border-r border-[var(--accent)] ${open ? 'rotate-y-[100deg] opacity-0 motion-reduce:rotate-y-0' : ''}`}
        >
          <div className={`${panel} rounded-tl-[100%_45%]`} />
        </div>
        <div
          className={`${door} right-0 origin-right border-l border-[var(--accent)] ${open ? 'rotate-y-[-100deg] opacity-0 motion-reduce:rotate-y-0' : ''}`}
        >
          <div className={`${panel} rounded-tr-[100%_45%]`} />
        </div>
      </div>

      <div
        inert={open}
        className={`glow absolute inset-0 z-20 flex flex-col items-center justify-center gap-8 px-6 text-center transition-[opacity,visibility] duration-200 ease-out ${open ? 'pointer-events-none invisible opacity-0' : ''}`}
      >
        <p className="max-w-3xl text-[clamp(2rem,8vw,5rem)] leading-tight font-semibold tracking-[0.04em] text-balance break-words uppercase">
          {headline}
        </p>
        {/* The click reaches the page's own handler, which unblocks sound and opens the doors */}
        <Button
          data-variant="solid"
          className="h-auto rounded-full px-10 py-3 text-base"
        >
          Open the doors
        </Button>
      </div>
    </>
  );
}
