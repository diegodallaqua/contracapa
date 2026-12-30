import { useEffectEvent, useLayoutEffect } from 'react';

/** The wheel rests for longer than this between two gestures, in milliseconds. */
const REST = 150;
/** A gesture that goes on for longer than this counts again, in milliseconds. */
const LONG_GESTURE = 800;
/** Shortest scroll of a wheel still being pushed, in pixels. The inertia of a touchpad is weaker. */
const PUSH = 50;

/**
 * Keeps the page still and calls `onGesture` once for each gesture of the mouse wheel or of the
 * touchpad, however strong it is. The direction is 1 to go down and -1 to go up.
 */
export function useWheelGesture(isActive: () => boolean, onGesture: (direction: number) => void) {
  const canHandle = useEffectEvent(isActive);
  const handle = useEffectEvent(onGesture);

  useLayoutEffect(() => {
    let lastScroll = -Infinity;
    let lastGesture = -Infinity;

    function onWheel(event: WheelEvent) {
      const isZoom = event.ctrlKey;
      if (isZoom || !canHandle()) return;
      event.preventDefault();

      const isNew = event.timeStamp - lastScroll > REST;
      const isLong = event.timeStamp - lastGesture > LONG_GESTURE;
      lastScroll = event.timeStamp;
      if (isNew || (isLong && Math.abs(event.deltaY) >= PUSH)) {
        lastGesture = event.timeStamp;
        handle(Math.sign(event.deltaY));
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);
}
