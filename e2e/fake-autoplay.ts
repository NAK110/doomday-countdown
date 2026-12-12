import type { Page } from '@playwright/test';

// * Playwright's own page scripts count as a user gesture, so under a real autoplay policy
// * the same page is blocked or allowed depending on timing. This fixes the answer
export function fakeAutoplay(page: Page, policy: 'blocked' | 'allowed') {
  return page.addInitScript(policy => {
    let clicked = false;
    addEventListener('click', () => (clicked = true), true);
    window.AudioContext = class extends window.AudioContext {
      get state(): AudioContextState {
        if (policy === 'allowed') return 'running';
        return clicked ? super.state : 'suspended';
      }
    };
  }, policy);
}
