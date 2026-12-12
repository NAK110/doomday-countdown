import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Backdrop } from '@/components/backdrop';
import { CountdownScreen } from '@/components/countdown-screen';
import { fromQuery } from '@/lib/countdown';

export async function generateMetadata({
  searchParams,
}: PageProps<'/'>): Promise<Metadata> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === 'string') query.set(key, value);
  }

  const title = fromQuery(query)?.headline || 'Doomsday Countdown';
  const description = 'Open to watch the countdown.';

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
  };
}

export default function Home() {
  return (
    <Suspense>
      <CountdownScreen backdrop={<Backdrop />} />
    </Suspense>
  );
}
