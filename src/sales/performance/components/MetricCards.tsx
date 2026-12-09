import { formatCount, formatMoney } from '../money';
import type { MetricValue } from '../types';
import { DeltaBadge } from './DeltaBadge';

export interface MetricCardsProps {
  metrics: MetricValue[];
}

// 三张指标卡：数值全部直接使用接口返回值，此处不做任何求和或二次计算。
export function MetricCards({ metrics }: MetricCardsProps) {
  return (
    <section className="perf-metrics" data-testid="metric-cards" aria-label="业绩指标">
      {metrics.map((metric) => (
        <article key={metric.key} className={'perf-card perf-card--' + metric.key} data-testid={'metric-card-' + metric.key}>
          <p className="perf-card__label">{metric.label}</p>
          <p className="perf-card__value" data-testid={'metric-value-' + metric.key}>
            {metric.unit === 'currency' ? formatMoney(metric.current) : formatCount(metric.current)}
          </p>
          <div className="perf-card__foot">
            <DeltaBadge delta={metric.delta} testId={'metric-delta-' + metric.key} />
            <span className="perf-card__previous" data-testid={'metric-previous-' + metric.key}>
              {'上一周期 ' + (metric.unit === 'currency' ? formatMoney(metric.previous) : formatCount(metric.previous))}
            </span>
          </div>
        </article>
      ))}
    </section>
  );
}
