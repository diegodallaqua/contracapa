import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { FakeEventSource } from './event-source';
import { setScreen } from './screen-size';
import { FakeIntersectionObserver } from './scroll';

// The search waits for the reader to stop typing, which takes most of the default second.
configure({ asyncUtilTimeout: 3_000 });

// Parts of the browser that jsdom does not have.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
Element.prototype.getAnimations = () => [];
Element.prototype.scrollIntoView = () => undefined;
window.scrollTo = () => undefined;
window.IntersectionObserver = FakeIntersectionObserver as unknown as typeof IntersectionObserver;
window.EventSource = FakeEventSource as unknown as typeof EventSource;
URL.createObjectURL = (file) => `blob:${(file as File).name}`;
URL.revokeObjectURL = () => undefined;

/** The files chosen in a test are on the page, but the form data of jsdom does not see them. */
window.FormData = class extends FormData {
  constructor(form?: HTMLFormElement) {
    super(form);
    for (const input of form?.querySelectorAll<HTMLInputElement>('input[type=file]') ?? []) {
      if (input.files?.[0]) this.set(input.name, input.files[0]);
    }
  }
};

beforeEach(() => setScreen('phone'));

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.className = '';
});
