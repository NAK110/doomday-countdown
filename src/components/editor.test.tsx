// @vitest-environment jsdom
import { createAgent } from '@ui-sdk/react/agent';
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Editor } from './editor';
import { momentFromLocal } from '@/lib/countdown';

// * jsdom leaves out the popup and layout methods ui-sdk calls
HTMLElement.prototype.showPopover = () => {};
HTMLElement.prototype.hidePopover = () => {};
Element.prototype.getAnimations = () => [];
Element.prototype.scrollIntoView = () => {};
Element.prototype.checkVisibility = () => true;
Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(cleanup);

test('an agent can find and set every part of a Countdown', async () => {
  const onStart = vi.fn();
  const agent = createAgent();
  render(
    <Editor
      initial={{
        headline: 'Old',
        endMessage: 'Old end',
        moment: momentFromLocal('2030-01-01', '00:00'),
        theme: 'green',
      }}
      onStart={onStart}
    />
  );

  const labels = agent.snapshot().map(entry => entry.label);
  for (const label of [
    'Headline',
    'Date',
    'Time',
    'End message',
    'Theme',
    'Start countdown',
  ]) {
    expect(labels).toContain(label);
  }
  expect(labels.every(Boolean)).toBe(true);

  const result = await agent.act({
    steps: [
      { ref: 'Headline', action: 'setValue', args: ['Launch'] },
      { ref: 'Date', action: 'setValue', args: ['2031-03-05'] },
      { ref: 'Time', action: 'setValue', args: ['18:30'] },
      { ref: 'End message', action: 'setValue', args: ['Live'] },
      { ref: 'Theme', action: 'setValue', args: ['gold'] },
      { ref: 'Start countdown', action: 'press' },
    ],
  });

  expect(result.error?.message).toBeUndefined();
  expect(onStart).toHaveBeenCalledWith({
    headline: 'Launch',
    endMessage: 'Live',
    moment: momentFromLocal('2031-03-05', '18:30'),
    theme: 'gold',
  });
});
