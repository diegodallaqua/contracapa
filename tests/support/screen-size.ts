/** jsdom has no layout, so each test says how wide the screen is. */
export function setScreen(size: 'phone' | 'desktop'): void {
  window.matchMedia = (media) =>
    Object.assign(new EventTarget(), { matches: size === 'desktop', media }) as MediaQueryList;
}
