import { act } from '@testing-library/react';

type Callback = (entries: Pick<IntersectionObserverEntry, 'isIntersecting'>[]) => void;

const watched = new Map<Element, Callback>();

/** jsdom has no layout, so each test says what is on the screen. */
export class FakeIntersectionObserver {
  readonly #callback: Callback;
  #target: Element | undefined;

  constructor(callback: Callback) {
    this.#callback = callback;
  }

  observe(target: Element) {
    this.#target = target;
    watched.set(target, this.#callback);
  }

  disconnect() {
    if (this.#target) watched.delete(this.#target);
  }
}

/** Takes the part of the page with this element out of the screen, as scrolling would do. */
export function scrollPast(element: Element): void {
  act(() => {
    for (const [target, callback] of watched) {
      if (target.contains(element)) callback([{ isIntersecting: false }]);
    }
  });
}
