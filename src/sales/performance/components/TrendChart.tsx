import { useEffect, useMemo, useRef } from 'react';
import { initTrendChart } from '../chart/echartsRuntime';
import { buildTrendOption, selectRecentPeriods, TREND_WINDOW } from '../chart/trendOption';
import { formatMoney } from '../money';
import type { TrendPoint } from '../types';

export interface TrendChartProps {
  points: TrendPoint[];
}

// 最近 12 个周期签约额柱状图（ECharts，Apache-2.0），悬停提示显示精确金额。
export function TrendChart({ points }: TrendChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const visible = useMemo(() => selectRecentPeriods(points), [points]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const handle = initTrendChart(element);
    handle.setOption(buildTrendOption(visible));
    const onResize = () => handle.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      handle.dispose();
    };
  }, [visible]);

  return (
    <section className="perf-section" data-testid="trend-section">
      <header className="perf-section__head">
        <h2 className="perf-section__title">最近 {TREND_WINDOW} 个周期签约额趋势</h2>
        <span className="perf-section__hint">柱状图，悬停查看精确金额；单位：签约额（首年金额口径）</span>
      </header>
      <div className="perf-trend" data-testid="trend-chart" ref={containerRef} />
      <ul className="perf-sr-only" data-testid="trend-data-table" aria-label="趋势数据（文字等价内容）">
        {visible.map((point) => (
          <li key={point.period} data-testid="trend-point" data-period={point.period}>
            {point.label}：{formatMoney(point.signedAmount)}
          </li>
        ))}
      </ul>
    </section>
  );
}
