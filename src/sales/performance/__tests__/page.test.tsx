import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
import { CALIBER_NOTE } from '../constants';
import { formatMoney } from '../money';

const CONSULTANT: Viewer = { id: 'c-03', name: '林墨', role: 'consultant' };
const SUPERVISOR: Viewer = { id: 'c-01', name: '陈屿', role: 'supervisor' };
const CLUB_LEADER: Viewer = { id: 'c-02', name: '周启', role: 'club_leader' };

async function renderPage(viewer: Viewer) {
  const result = render(<PerformancePage viewerOverride={viewer} />);
  await screen.findByTestId('metric-cards');
  return result;
}

describe('业绩看板页面', () => {
  it('AC1 页面同时展示口径说明原文与 3 张指标卡片', async () => {
    await renderPage(CONSULTANT);
    expect(screen.getByTestId('caliber-note')).toHaveTextContent(CALIBER_NOTE);
    expect(screen.getByTestId('caliber-note').textContent).toBe(CALIBER_NOTE);
    expect(screen.getAllByTestId(/^metric-card-/)).toHaveLength(3);
  });

  it('AC2 会所负责人视角本人所在行高亮且只有一行', async () => {
    const { container } = await renderPage(CLUB_LEADER);
    const highlighted = container.querySelectorAll('tr.perf-row--self');
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]).toHaveTextContent('周启');
  });

  it('AC3 冲回行金额为红色负数', async () => {
    await renderPage(CLUB_LEADER);
    const rollback = document.querySelectorAll('.perf-amount--rollback');
    expect(rollback).toHaveLength(1);
    expect(rollback[0].textContent).toMatch(/^-¥[0-9,]+$/);
  });

  it('汇总值逐字等于接口返回（页面不做求和）', async () => {
    await renderPage(CONSULTANT);
    const expected = createMockPerformance({
      viewer: CONSULTANT,
      periodType: 'month',
      period: '2026-12',
      scope: 'self',
    });
    expect(screen.getByTestId('metric-value-signedAmount')).toHaveTextContent(
      formatMoney(expected.metrics[0].current),
    );
    expect(screen.getByTestId('metric-value-contracts')).toHaveTextContent(
      String(expected.metrics[1].current),
    );
    expect(screen.getByTestId('metric-value-workstations')).toHaveTextContent(
      String(expected.metrics[2].current),
    );
    expect(screen.getByTestId('leaderboard-amount-c-03')).toHaveTextContent(
      formatMoney(expected.leaderboard[0].signedAmount),
    );
  });

  it('趋势区渲染最近 12 个周期的文字等价数据', async () => {
    await renderPage(CLUB_LEADER);
    expect(screen.getAllByTestId('trend-point')).toHaveLength(12);
    expect(chart.setOption).toHaveBeenCalled();
    const option = chart.setOption.mock.calls[chart.setOption.mock.calls.length - 1][0];
    expect(option.series[0].data).toHaveLength(12);
  });

  it('合同列表含签约与冲回两种类型', async () => {
    await renderPage(CLUB_LEADER);
    const kinds = Array.from(document.querySelectorAll('[data-testid^="contract-kind-"]')).map(
      (node) => node.getAttribute('data-kind'),
    );
    const expected = createMockPerformance({
      viewer: CLUB_LEADER,
      periodType: 'month',
      period: '2026-12',
      scope: 'club',
    });
    const signCount = expected.contracts.filter((contract) => contract.kind === 'sign').length;
    expect(kinds.filter((kind) => kind === 'sign')).toHaveLength(signCount);
    expect(kinds.filter((kind) => kind === 'rollback')).toHaveLength(1);
    expect(signCount).toBeGreaterThan(12);
  });

  it('主管视角默认按团队取数（排行榜 8 行）', async () => {
    await renderPage(SUPERVISOR);
    expect(screen.getAllByTestId(/^leaderboard-amount-/)).toHaveLength(8);
  });

  it('主管切换范围到会所后重新取数（排行榜 12 行）', async () => {
    const user = userEvent.setup();
    await renderPage(SUPERVISOR);
    await user.click(screen.getByText('会所'));
    await waitFor(() => expect(screen.getAllByTestId(/^leaderboard-amount-/)).toHaveLength(12));
    expect(screen.getByTestId('scope-switch').querySelector('.t-is-checked')).toHaveTextContent('会所');
  });

  it('周期类型切到「年」后按年周期取数', async () => {
    const user = userEvent.setup();
    await renderPage(CLUB_LEADER);
    await user.click(screen.getByText('年'));
    await waitFor(() => expect(screen.getByTestId('viewer-line')).toHaveTextContent('2026 年'));
    expect(screen.getByTestId('viewer-line')).not.toHaveTextContent('2026 年 12 月');
  });

  it('周期类型切到「季」后标题显示季度', async () => {
    const user = userEvent.setup();
    await renderPage(CLUB_LEADER);
    await user.click(screen.getByText('季'));
    await waitFor(() => expect(screen.getByTestId('viewer-line')).toHaveTextContent('2026 年第四季度'));
  });
});
