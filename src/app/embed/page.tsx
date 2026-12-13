import { Suspense } from 'react';
import { Backdrop } from '@/components/backdrop';
import { CountdownEmbed } from '@/components/countdown-embed';

export default function Embed() {
  return (
    <Suspense>
      <CountdownEmbed backdrop={<Backdrop />} />
    </Suspense>
  );
}
