import { useSyncExternalStore } from 'react';
import NumberFlow from '@number-flow/react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

/** True when the user asked the OS for less motion. Read in JS so tweens stop too, not only CSS. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/** A number that rolls to its new value (NumberFlow keeps the on-screen digits as the
 *  start of the next tween, so fast slider drags never snap back). Under reduced
 *  motion it shows the final value at once. */
export default function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <NumberFlow
      value={value}
      suffix={suffix}
      format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false }}
      animated={!reduced}
      transformTiming={{ duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      spinTiming={{ duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      opacityTiming={{ duration: 200, easing: 'ease-out' }}
    />
  );
}
