import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useWheelGesture } from './use-wheel-gesture';

/** Scrolls of the wheel, each one some milliseconds after the one before. */
function scroll(steps: { after: number; deltaY: number }[], options?: WheelEventInit) {
  let time = 0;
  return steps.map(({ after, deltaY }) => {
    time += after;
    const event = new WheelEvent('wheel', { deltaY, cancelable: true, ...options });
    Object.defineProperty(event, 'timeStamp', { value: time });
    window.dispatchEvent(event);
    return event;
  });
}

const repeat = (times: number, after: number, deltaY: number) =>
  Array.from({ length: times }, () => ({ after, deltaY }));

function setUp({ isActive = true } = {}) {
  const onGesture = vi.fn<(direction: number) => void>();
  renderHook(() => useWheelGesture(() => isActive, onGesture));
  return onGesture;
}

describe('useWheelGesture', () => {
  it('counts a gesture once, however strong it is', () => {
    const onGesture = setUp();

    scroll(repeat(5, 40, 300));

    expect(onGesture.mock.calls).toEqual([[1]]);
  });

  it('counts again after a rest, in the direction of each gesture', () => {
    const onGesture = setUp();

    scroll([
      { after: 0, deltaY: 100 },
      { after: 400, deltaY: 100 },
      { after: 400, deltaY: -100 },
    ]);

    expect(onGesture.mock.calls).toEqual([[1], [1], [-1]]);
  });

  it('goes on while the wheel is pushed, but not with the inertia of a touchpad', () => {
    const onGesture = setUp();

    scroll(repeat(20, 100, 100));
    expect(onGesture).toHaveBeenCalledTimes(3);

    onGesture.mockClear();
    scroll([{ after: 5_000, deltaY: 120 }, ...repeat(100, 16, 20)]);
    expect(onGesture).toHaveBeenCalledTimes(1);
  });

  it('keeps the page still, except to zoom', () => {
    setUp();
    expect(scroll(repeat(1, 0, 100))[0]?.defaultPrevented).toBe(true);
    expect(scroll(repeat(1, 0, 100), { ctrlKey: true })[0]?.defaultPrevented).toBe(false);
  });

  it('leaves the wheel to the page when it is not active', () => {
    const onGesture = setUp({ isActive: false });

    expect(scroll(repeat(1, 0, 100))[0]?.defaultPrevented).toBe(false);
    expect(onGesture).not.toHaveBeenCalled();
  });
});
