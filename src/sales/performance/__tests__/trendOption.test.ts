import { describe, expect, it } from 'vitest';
import { buildTrendOption, selectRecentPeriods, TREND_WINDOW } from '../chart/trendOption';
import { monthPeriods, periodLabel } from '../periods';
import type { TrendPoint } from '../types';

const POINTS: TrendPoint[] = monthPeriods(24).map((period, index) => ({
  period,
  label: periodLabel('month', period),
  signedAmount: 100000000 + index * 7000000,
}));

describe('12 个周期趋势图 option', () => {
  it('24 个周期只取最近 12 个', () => {
    expect(TREND_WINDOW).toBe(12);
    const visible = selectRecentPeriods(POINTS);
    expect(visible).toHaveLength(12);
    expect(visible[11].period).toBe(POINTS[23].period);
    expect(visible[0].period).toBe(POINTS[12].period);
  });

  it('柱状图数据等于最近 12 期签约额，柱子数为 12', () => {
    const option = buildTrendOption(POINTS);
    expect(option.series).toHaveLength(1);
    expect(option.series[0].type).toBe('bar');
    expect(option.series[0].data).toHaveLength(12);
    expect(option.series[0].data[11]).toBe(POINTS[23].signedAmount);
  });

  it('横轴标签为 12 个周期的中文标签', () => {
    const option = buildTrendOption(POINTS);
    expect(option.xAxis.data).toHaveLength(12);
    expect(option.xAxis.data[11]).toBe('2026 年 12 月');
  });

  it('悬停提示显示精确金额（不做四舍五入）', () => {
    const option = buildTrendOption([
      { period: '2026-12', label: '2026 年 12 月', signedAmount: 1234567890 },
    ]);
    const text = option.tooltip.formatter([{ axisValue: '2026 年 12 月', value: 1234567890 }]);
    expect(text).toContain('¥12,345,678.90');
  });

  it('纵轴用万 / 亿简写但不影响提示框精度', () => {
    const option = buildTrendOption(POINTS);
    expect(option.yAxis.axisLabel.formatter(120000000)).toBe('¥120 万');
    expect(option.yAxis.axisLabel.formatter(1200000000)).toBe('¥1200 万');
    expect(option.yAxis.axisLabel.formatter(12000000000)).toBe('¥1.2 亿');
  });
});
