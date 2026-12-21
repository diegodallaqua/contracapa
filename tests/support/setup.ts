import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { setScreen } from './screen-size';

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
