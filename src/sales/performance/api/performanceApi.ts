// 唯一对接点：页面所有数据都经由 fetchPerformance 取回，接入真实后端时只改本文件。
//
// 约定接口：GET {API_BASE}/api/v1/sales/performance
//   query: period_type=month|quarter|year&period=2026-12&scope=self|team|club
// 返回字段见 README「接口约定」一节；金额一律为「分」的整数。
import type { PerformanceData, PeriodType, Scope, Viewer } from '../types';
import { createMockPerformance } from './mockData';

export interface PerformanceQuery {
  viewer: Viewer;
  periodType: PeriodType;
  period: string;
  scope: Scope;
}


/** 演示环境用接口桩；联调时把本函数体换成下面的注释实现即可，组件无需改动。 */
export async function fetchPerformance(
  query: PerformanceQuery,
  signal?: AbortSignal,
): Promise<PerformanceData> {
  // const baseUrl = import.meta.env.VITE_API_BASE ?? '';
  // const params = new URLSearchParams({ period_type: query.periodType, period: query.period, scope: query.scope });
  // const response = await fetch(baseUrl + '/api/v1/sales/performance?' + params.toString(), { signal });
  // if (!response.ok) throw new Error('业绩数据加载失败：HTTP ' + response.status);
  // return (await response.json()) as PerformanceData;
  await delay(LATENCY_MS, signal);
  return createMockPerformance(query);
}

const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 180;

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
    });
  });
}
