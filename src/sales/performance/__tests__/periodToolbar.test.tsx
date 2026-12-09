import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PeriodToolbar } from '../components/PeriodToolbar';

function renderToolbar(overrides: Partial<ComponentProps<typeof PeriodToolbar>> = {}) {
  const props = {
    periodType: 'month' as const,
    period: '2026-12',
    scope: 'team' as const,
    showScopeSwitch: true,
    onPeriodTypeChange: vi.fn(),
    onPeriodChange: vi.fn(),
    onScopeChange: vi.fn(),
    ...overrides,
  };
  return { props, ...render(<PeriodToolbar {...props} />) };
}

describe('顶部周期与范围切换', () => {
  it('周期类型提供 月 / 季 / 年 三个选项', () => {
    renderToolbar();
    expect(screen.getByText('月')).toBeInTheDocument();
    expect(screen.getByText('季')).toBeInTheDocument();
    expect(screen.getByText('年')).toBeInTheDocument();
  });

  it('切换到「季」时回调返回 quarter', async () => {
    const user = userEvent.setup();
    const { props } = renderToolbar();
    await user.click(screen.getByText('季'));
    expect(props.onPeriodTypeChange).toHaveBeenCalledWith('quarter');
  });

  it('周期选择器绑定当前周期', () => {
    renderToolbar();
    const input = screen.getByTestId('period-select').querySelector('input');
    expect(input).not.toBeNull();
    expect((input as HTMLInputElement).value).toBe('2026 年 12 月');
  });

  it('showScopeSwitch 为 true 时渲染范围切换并提供三个选项', () => {
    renderToolbar({ showScopeSwitch: true });
    const scopeSwitch = screen.getByTestId('scope-switch');
    expect(scopeSwitch).toHaveTextContent('本人');
    expect(scopeSwitch).toHaveTextContent('团队');
    expect(scopeSwitch).toHaveTextContent('会所');
  });

  it('showScopeSwitch 为 false 时完全不渲染范围切换（AC4）', () => {
    renderToolbar({ showScopeSwitch: false });
    expect(screen.queryByTestId('scope-switch')).toBeNull();
    expect(screen.queryByText('统计范围')).toBeNull();
    expect(screen.queryByText('会所')).toBeNull();
  });

  it('切换范围回调返回所选 scope', async () => {
    const user = userEvent.setup();
    const { props } = renderToolbar();
    await user.click(screen.getByText('会所'));
    expect(props.onScopeChange).toHaveBeenCalledWith('club');
  });
});
