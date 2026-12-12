import { Fragment } from 'react';
import type { Remaining } from '@/lib/remaining';

const units = ['months', 'days', 'hours', 'minutes', 'seconds'] as const;

export function Clock({ left }: { left: Remaining | null }) {
  return (
    <div role="timer" className="flex items-start justify-center">
      {units.map((unit, index) => (
        <Fragment key={unit}>
          {index > 0 && (
            <span
              aria-hidden="true"
              className="px-[0.6vw] text-[clamp(1.6rem,7vw,5.5rem)] leading-none"
            >
              :
            </span>
          )}
          <div className="flex w-[clamp(3.4rem,13vw,10rem)] flex-col items-center gap-2 sm:gap-3">
            <span className="text-[clamp(1.9rem,8vw,6.5rem)] leading-none tracking-[0.06em] tabular-nums">
              {left ? String(left[unit]).padStart(2, '0') : '--'}
            </span>
            <span className="text-[clamp(0.55rem,1.1vw,0.85rem)] font-semibold tracking-[0.14em] uppercase">
              {unit}
            </span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
