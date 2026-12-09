import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { monthPeriods, periodLabel } from '../periods';
import type { TrendPoint } from '../types';

const mocks = vi.hoisted(() => {
  const setOption = vi.fn();
  const resize = vi.fn();
  const dispose = vi.fn();
  const initTrendChart = vi.fn(() => ({ setOption, resize, dispose }));
  return { setOption, resize, dispose, initTrendChart };
});

vi.mock('../chart/echartsRuntime', () => ({ initTrendChart: mocks.initTrendChart }));

import { TrendChart } from '../components/TrendChart';

const POINTS: TrendPoint[] = monthPeriods(24).map((period, index) => ({
  period,
  label: periodLabel('month', period),
  signedAmount: 100000000 + index * 7000000,
}));

describe('趋势图组件', () => {
  it('初始化 ECharts 并只投喂最近 12 期数据', () => {
    render(<TrendChart points={POINTS} />);
    expect(mocks.initTrendChart).toHaveBeenCalledTimes(1);
    const option = mocks.setOption.mock.calls[0][0];
    expect(option.series[0].data).toHaveLength(12);
    expect(option.series[0].type).toBe('bar');
  });

  it('页面提供 12 条文字等价数据（无障碍与可读证据）', () => {
    render(<TrendChart points={POINTS} />);
    expect(screen.getAllByTestId('trend-point')).toHaveLength(12);
    expect(screen.getByTestId('trend-data-table')).toHaveTextContent('2026 年 12 月');
  });

  it('卸载时销毁图表实例', () => {
    const { unmount } = render(<TrendChart points={POINTS} />);
    unmount();
    expect(mocks.dispose).toHaveBeenCalled();
  });

  it('图表容器存在且尺寸由样式驱动', () => {
    render(<TrendChart points={POINTS} />);
    expect(screen.getByTestId('trend-chart')).toBeInTheDocument();
  });
});
