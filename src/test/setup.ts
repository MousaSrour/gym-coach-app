import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import i18n from '@/i18n';

beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('en');
});

afterEach(cleanup);

// jsdom has no layout, so it cannot scroll.
window.scrollTo = () => undefined;

// jsdom has no modal dialogs yet; this is enough to open and close them.
if (!('showModal' in HTMLDialogElement.prototype)) {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
    },
  });
}

// jsdom has no media queries: nobody in the tests asks for reduced motion.
Object.assign(window, { matchMedia: () => ({ matches: false }) });
