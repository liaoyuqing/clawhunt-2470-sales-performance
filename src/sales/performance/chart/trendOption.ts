// 12 个月趋势柱状图的 option 构造（纯函数，便于单测）。
import { formatMoney } from '../money';
import type { TrendPoint } from '../types';

export const TREND_WINDOW = 12;

/** 取最近 12 个周期；少于 12 个时按实际数量渲染。 */
export function selectRecentPeriods(points: TrendPoint[], window = TREND_WINDOW): TrendPoint[] {
  return points.slice(-window);
}

export interface TrendTooltipParam {
  axisValue: string;
  value: number;
}

function trimZero(value: number): string {
  return value.toFixed(1).replace(/\.0$/, '');
}

/** 纵轴刻度：元 → 万 / 亿 简写；悬停提示不受影响。 */
function compactYuan(cents: number): string {
  const yuan = cents / 100;
  if (Math.abs(yuan) >= 100000000) return '¥' + trimZero(yuan / 100000000) + ' 亿';
  if (Math.abs(yuan) >= 10000) return '¥' + Math.round(yuan / 10000) + ' 万';
  return '¥' + Math.round(yuan);
}

export interface TrendOption {
  grid: { left: number; right: number; top: number; bottom: number };
  tooltip: {
    trigger: string;
    axisPointer: { type: string };
    formatter: (params: TrendTooltipParam[]) => string;
  };
  xAxis: {
    type: 'category';
    data: string[];
    axisTick: { show: boolean };
    axisLabel: { color: string; interval: number };
  };
  yAxis: {
    type: 'value';
    splitLine: { lineStyle: { color: string } };
    axisLabel: { color: string; formatter: (value: number) => string };
  };
  series: {
    type: 'bar';
    name: string;
    data: number[];
    barMaxWidth: number;
    itemStyle: { color: string; borderRadius: number[] };
  }[];
}

export function buildTrendOption(points: TrendPoint[]): TrendOption {
  const visible = selectRecentPeriods(points);
  return {
    grid: { left: 64, right: 20, top: 28, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      // 悬停显示精确金额：直接对「分」格式化，不做万分位或四舍五入。
      formatter: (params) => {
        const first = params[0];
        if (!first) return '';
        return first.axisValue + '<br/>签约额：' + formatMoney(Number(first.value));
      },
    },
    xAxis: {
      type: 'category',
      data: visible.map((point) => point.label),
      axisTick: { show: false },
      axisLabel: { color: '#646a73', interval: 0 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#eef0f3' } },
      axisLabel: { color: '#646a73', formatter: (value: number) => compactYuan(value) },
    },
    series: [
      {
        type: 'bar',
        name: '签约额',
        data: visible.map((point) => point.signedAmount),
        barMaxWidth: 30,
        itemStyle: { color: '#0052d9', borderRadius: [4, 4, 0, 0] },
      },
    ],
  };
}
