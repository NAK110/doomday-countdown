import { Clock } from '@/components/clock';
import type { Remaining } from '@/lib/remaining';

export function CountdownFace({
  text,
  left,
  inert,
}: {
  text: string | undefined;
  left: Remaining | null;
  inert?: boolean;
}) {
  return (
    <div
      inert={inert}
      className="glow relative mt-auto flex flex-col items-center gap-5 px-3 pb-[14vh] text-center sm:gap-7"
    >
      <h1 className="min-h-[1.3em] max-w-4xl text-[clamp(1.3rem,4vw,2.75rem)] leading-snug font-semibold tracking-[0.04em] text-balance break-words uppercase">
        {text}
      </h1>
      <Clock left={left} />
    </div>
  );
}
