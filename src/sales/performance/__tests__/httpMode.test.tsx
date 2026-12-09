import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PerformanceData, ViewerRole } from '../types';

const chart = vi.hoisted(() => ({
  initTrendChart: vi.fn(() => ({ setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() })),
}));
const api = vi.hoisted(() => ({ fetchPerformance: vi.fn() }));
vi.mock('../api/performanceApi', () => ({ fetchPerformance: api.fetchPerformance }));
vi.mock('../chart/echartsRuntime', () => ({ initTrendChart: chart.initTrendChart }));

import { PerformancePage } from '../PerformancePage';
import { createMockPerformance } from '../api/mockData';
import { VIEWER_PRESETS } from '../session';

function backendData(role: ViewerRole): PerformanceData {
  return createMockPerformance({
    viewer: VIEWER_PRESETS[role],
    periodType: 'month',
    period: '2026-12',
    scope: role === 'club_leader' ? 'club' : 'self',
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  window.history.replaceState({}, '', '/');
});

describe('http 数据源下的角色与可见范围安全', () => {
  it('URL 带 ?view=club_leader 也不会拿到会所负责人视角，角色取自接口', async () => {
    vi.stubEnv('VITE_DATA_SOURCE', 'http');
    window.history.replaceState({}, '', '/sales/performance?view=club_leader');
    api.fetchPerformance.mockResolvedValue(backendData('consultant'));
    render(<PerformancePage />);
    await screen.findByTestId('metric-cards');
    const query = api.fetchPerformance.mock.calls[0][0] as { viewer?: unknown };
    expect(query.viewer).toBeUndefined();
    expect(screen.getByTestId('viewer-line')).toHaveTextContent('顾问');
    expect(screen.queryByTestId('scope-switch')).toBeNull();
  });

  it('接口返回会所负责人时页面按后端角色渲染范围控件', async () => {
    vi.stubEnv('VITE_DATA_SOURCE', 'http');
    window.history.replaceState({}, '', '/sales/performance?view=consultant');
    api.fetchPerformance.mockResolvedValue(backendData('club_leader'));
    render(<PerformancePage />);
    await screen.findByTestId('metric-cards');
    expect(screen.getByTestId('viewer-line')).toHaveTextContent('会所负责人');
    expect(screen.getByTestId('scope-switch')).toBeInTheDocument();
  });

  it('mock 模式仍允许 ?view= 选择演示身份（截图脚本依赖）', async () => {
    window.history.replaceState({}, '', '/sales/performance?view=supervisor');
    api.fetchPerformance.mockResolvedValue(backendData('consultant'));
    render(<PerformancePage />);
    await screen.findByTestId('metric-cards');
    expect(screen.getByTestId('viewer-line')).toHaveTextContent('主管');
    expect(screen.getByTestId('scope-switch')).toBeInTheDocument();
  });
});
