// 唯一对接点：页面所有数据都经由 fetchPerformance 取回，接入真实后端时只改本文件。
//
// 约定接口：GET {API_BASE}/api/v1/sales/performance
//   query: period_type=month|quarter|year&period=2026-12&scope=self|team|club（scope 仅为意向）
// 返回字段见 README「接口约定」一节；金额一律为「分」的整数。
// 身份不由请求参数传递：http 模式下角色与可见范围取自后端返回的 viewer 与 scope 字段。
import { dataSource, viewerOfRole } from '../session';
import type { PerformanceData, PeriodType, Scope, Viewer } from '../types';
import { createMockPerformance } from './mockData';

export interface PerformanceQuery {
  /** 仅 mock 演示身份；http 模式忽略，角色以接口返回的登录态为准。 */
  viewer?: Viewer;
  periodType: PeriodType;
  period: string;
  /** 请求的统计范围（意向）；http 模式下由后端按权限裁定并回传实际范围。 */
  scope?: Scope;
}

export async function fetchPerformance(
  query: PerformanceQuery,
  signal?: AbortSignal,
): Promise<PerformanceData> {
  if (dataSource() === 'http') return fetchPerformanceFromHttp(query, signal);
  await delay(LATENCY_MS, signal);
  return createMockPerformance({
    viewer: query.viewer ?? viewerOfRole('consultant'),
    periodType: query.periodType,
    period: query.period,
    scope: query.scope ?? 'self',
  });
}

/** 真实接口：只发送周期与范围意向，不发送身份参数；可见范围由后端按登录人裁定。 */
async function fetchPerformanceFromHttp(
  query: PerformanceQuery,
  signal?: AbortSignal,
): Promise<PerformanceData> {
  const baseUrl = import.meta.env.VITE_API_BASE ?? '';
  const params = new URLSearchParams({ period_type: query.periodType, period: query.period });
  if (query.scope) params.set('scope', query.scope);
  const response = await fetch(baseUrl + '/api/v1/sales/performance?' + params.toString(), {
    signal,
    credentials: 'include',
  });
  if (!response.ok) throw new Error('业绩数据加载失败：HTTP ' + response.status);
  const data = (await response.json()) as PerformanceData;
  if (!data || !data.viewer || !data.viewer.role) {
    throw new Error('接口未返回登录人角色，无法确定可见数据范围');
  }
  return data;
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
