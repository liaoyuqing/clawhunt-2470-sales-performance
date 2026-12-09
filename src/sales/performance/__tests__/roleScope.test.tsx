import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Viewer } from '../types';

const chart = vi.hoisted(() => {
  const setOption = vi.fn();
  const resize = vi.fn();
  const dispose = vi.fn();
  const initTrendChart = vi.fn(() => ({ setOption, resize, dispose }));
  return { setOption, resize, dispose, initTrendChart };
});

vi.mock('../chart/echartsRuntime', () => ({ initTrendChart: chart.initTrendChart }));

import { PerformancePage } from '../PerformancePage';
import { createMockPerformance } from '../api/mockData';

const CONSULTANT: Viewer = { id: 'c-03', name: '林墨', role: 'consultant' };
const SUPERVISOR: Viewer = { id: 'c-01', name: '陈屿', role: 'supervisor' };
const CLUB_LEADER: Viewer = { id: 'c-02', name: '周启', role: 'club_leader' };

async function renderPage(viewer: Viewer) {
  const result = render(<PerformancePage viewerOverride={viewer} />);
  await screen.findByTestId('metric-cards');
  return result;
}

describe('角色视角与范围切换可见性', () => {
  it('AC4 顾问视角不渲染范围切换控件（scope-switch 节点数为 0）', async () => {
    await renderPage(CONSULTANT);
    expect(screen.queryByTestId('scope-switch')).toBeNull();
    expect(screen.queryByText('统计范围')).toBeNull();
    expect(document.querySelectorAll('[data-testid="scope-option"]')).toHaveLength(0);
  });

  it('S1 主管视角渲染范围切换（本人 / 团队 / 会所）', async () => {
    await renderPage(SUPERVISOR);
    const scopeSwitch = screen.getByTestId('scope-switch');
    expect(scopeSwitch).toHaveTextContent('本人');
    expect(scopeSwitch).toHaveTextContent('团队');
    expect(scopeSwitch).toHaveTextContent('会所');
  });

  it('S2 会所负责人视角渲染范围切换，默认统计范围为会所', async () => {
    await renderPage(CLUB_LEADER);
    expect(screen.getByTestId('scope-switch')).toBeInTheDocument();
    const checked = screen.getByTestId('scope-switch').querySelector('.t-is-checked');
    expect(checked).not.toBeNull();
    expect(checked).toHaveTextContent('会所');
  });

  it('S3 顾问不传范围，接口按本人口径返回（排行榜只有本人 1 行）', async () => {
    await renderPage(CONSULTANT);
    const expected = createMockPerformance({
      viewer: CONSULTANT,
      periodType: 'month',
      period: '2026-12',
      scope: 'self',
    });
    expect(screen.getAllByTestId(/^leaderboard-amount-/)).toHaveLength(1);
    expect(screen.getAllByTestId(/^contract-kind-/)).toHaveLength(expected.contracts.length);
    expect(screen.getByTestId('consultant-c-03')).toHaveTextContent('林墨');
  });

  it('S4 顾问视角顶部仍保留周期类型与周期选择', async () => {
    await renderPage(CONSULTANT);
    expect(screen.getByTestId('period-type-switch')).toHaveTextContent('月');
    expect(screen.getByTestId('period-type-switch')).toHaveTextContent('季');
    expect(screen.getByTestId('period-type-switch')).toHaveTextContent('年');
    expect(screen.getByTestId('period-select')).toBeInTheDocument();
  });
});
