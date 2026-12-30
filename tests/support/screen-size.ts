/** jsdom has no layout, so each test says how wide the screen is. Phones answer to the touch. */
export function setScreen(size: 'phone' | 'desktop'): void {
  window.matchMedia = (media) => {
    const expected = media === '(pointer: coarse)' ? 'phone' : 'desktop';
    return Object.assign(new EventTarget(), {
      matches: size === expected,
      media,
    }) as MediaQueryList;
  };
}
