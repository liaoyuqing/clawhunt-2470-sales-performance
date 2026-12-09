import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { toDelta } from '../delta';
import { MetricCards } from '../components/MetricCards';
import type { MetricValue } from '../types';

const METRICS: MetricValue[] = [
  {
    key: 'signedAmount',
    label: '签约额（首年金额口径）',
    unit: 'currency',
    current: 860000000,
    previous: 640000000,
    delta: toDelta(860000000, 640000000),
  },
  {
    key: 'contracts',
    label: '签约合同数',
    unit: 'count',
    current: 18,
    previous: 21,
    delta: toDelta(18, 21),
  },
  {
    key: 'workstations',
    label: '签约工位数',
    unit: 'count',
    current: 27,
    previous: 0,
    delta: toDelta(27, 0),
  },
];

describe('指标卡片', () => {
  it("固定渲染 3 张卡片（AC1）", () => {
    render(<MetricCards metrics={METRICS} />);
    expect(screen.getAllByTestId(/^metric-card-/)).toHaveLength(3);
  });

  it('卡片标题逐字正确', () => {
    render(<MetricCards metrics={METRICS} />);
    expect(screen.getByText('签约额（首年金额口径）')).toBeInTheDocument();
    expect(screen.getByText('签约合同数')).toBeInTheDocument();
    expect(screen.getByText('签约工位数')).toBeInTheDocument();
  });

  it('数值直接来自接口返回值并做千分位格式化，不做前端求和', () => {
    render(<MetricCards metrics={METRICS} />);
    expect(screen.getByTestId('metric-value-signedAmount')).toHaveTextContent('¥8,600,000');
    expect(screen.getByTestId('metric-value-contracts')).toHaveTextContent('18');
    expect(screen.getByTestId('metric-value-workstations')).toHaveTextContent('27');
  });

  it('分位金额按接口原值渲染（不做四舍五入或折算）', () => {
    render(
      <MetricCards
        metrics={[
          {
            key: 'signedAmount',
            label: '签约额（首年金额口径）',
            unit: 'currency',
            current: 123456789,
            previous: 1,
            delta: toDelta(123456789, 1),
          },
        ]}
      />,
    );
    expect(screen.getByTestId('metric-value-signedAmount')).toHaveTextContent('¥1,234,567.89');
  });

  it('上升为绿色箭头（perf-delta--up + ▲）', () => {
    render(<MetricCards metrics={METRICS} />);
    const delta = screen.getByTestId('metric-delta-signedAmount');
    expect(delta).toHaveAttribute('data-state', 'up');
    expect(delta.className).toContain('perf-delta--up');
    expect(delta).toHaveTextContent('▲');
    expect(delta).toHaveTextContent('+34.4%');
  });

  it('下降为红色箭头（perf-delta--down + ▼）', () => {
    render(<MetricCards metrics={METRICS} />);
    const delta = screen.getByTestId('metric-delta-contracts');
    expect(delta).toHaveAttribute('data-state', 'down');
    expect(delta.className).toContain('perf-delta--down');
    expect(delta).toHaveTextContent('▼');
    expect(delta).toHaveTextContent('-14.3%');
  });

  it('上一周期为 0 时显示「—」且不出现箭头', () => {
    render(<MetricCards metrics={METRICS} />);
    const delta = screen.getByTestId('metric-delta-workstations');
    expect(delta).toHaveAttribute('data-state', 'none');
    expect(delta).toHaveTextContent('—');
    expect(delta.querySelector('.perf-delta__arrow')).toBeNull();
    expect(delta.className).not.toContain('perf-delta--up');
    expect(delta.className).not.toContain('perf-delta--down');
  });

  it('上一周期数值也展示，便于核对口径', () => {
    render(<MetricCards metrics={METRICS} />);
    expect(screen.getByTestId('metric-previous-signedAmount')).toHaveTextContent('上一周期 ¥6,400,000');
  });
});
