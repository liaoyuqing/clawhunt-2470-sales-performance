// 与上一周期的变化：方向 + 百分比。上一周期为 0 时没有可比的基数，percent 记为 null。
import type { MetricDelta } from './types';

export function toDelta(current: number, previous: number): MetricDelta {
  if (previous <= 0) {
    return { direction: 'flat', percent: null };
  }
  const diff = current - previous;
  const percent = Math.round((diff / previous) * 1000) / 10;
  const direction = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
  return { direction, percent };
}

/** 0.125 → "+12.5%"；负数自带负号 → "-8.3%" */
export function formatPercent(percent: number): string {
  const sign = percent > 0 ? '+' : '';
  return sign + percent.toFixed(1) + '%';
}
