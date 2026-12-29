import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { setScreen } from './screen-size';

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

beforeEach(() => setScreen('phone'));

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.className = '';
});
