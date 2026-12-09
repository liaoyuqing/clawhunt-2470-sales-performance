import { formatPercent } from '../delta';
import type { MetricDelta } from '../types';

export interface DeltaBadgeProps {
  delta: MetricDelta;
  testId?: string;
}

// 上升绿色箭头、下降红色箭头；上一周期为 0（percent 为 null）时显示「—」，不出现箭头。
export function DeltaBadge({ delta, testId = 'metric-delta' }: DeltaBadgeProps) {
  if (delta.percent === null) {
    return (
      <span className="perf-delta perf-delta--none" data-testid={testId} data-state="none">
        —
      </span>
    );
  }
  if (delta.direction === 'flat') {
    return (
      <span className="perf-delta perf-delta--flat" data-testid={testId} data-state="flat">
        持平
      </span>
    );
  }
  const up = delta.direction === 'up';
  return (
    <span
      className={'perf-delta ' + (up ? 'perf-delta--up' : 'perf-delta--down')}
      data-testid={testId}
      data-state={delta.direction}
    >
      <span className="perf-delta__arrow" aria-hidden="true">
        {up ? '▲' : '▼'}
      </span>
      <span className="perf-delta__value">{formatPercent(delta.percent)}</span>
    </span>
  );
}
