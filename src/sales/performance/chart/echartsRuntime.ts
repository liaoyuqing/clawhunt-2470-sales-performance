// ECharts 运行时：按需引入柱状图、坐标轴、提示框与 Canvas 渲染器，避免整包引入。
// ECharts 许可证：Apache-2.0。
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsCoreOption } from 'echarts/core';
import type { TrendOption } from './trendOption';

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

export interface TrendChartHandle {
  setOption: (option: TrendOption) => void;
  resize: () => void;
  dispose: () => void;
}

export function initTrendChart(element: HTMLElement): TrendChartHandle {
  const chart = echarts.init(element);
  return {
    setOption: (option) => chart.setOption(option as unknown as EChartsCoreOption),
    resize: () => chart.resize(),
    dispose: () => chart.dispose(),
  };
}
