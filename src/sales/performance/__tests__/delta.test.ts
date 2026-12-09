import { describe, expect, it } from 'vitest';
import { formatPercent, toDelta } from '../delta';

describe('与上一周期的变化', () => {
  it('本期高于上一周期为 up', () => {
    const delta = toDelta(860000000, 640000000);
    expect(delta.direction).toBe('up');
    expect(delta.percent).toBe(34.4);
  });

  it('本期低于上一周期为 down', () => {
    const delta = toDelta(18, 21);
    expect(delta.direction).toBe('down');
    expect(delta.percent).toBe(-14.3);
  });

  it('上一周期为 0 时没有百分比（界面显示「—」）', () => {
    const delta = toDelta(27, 0);
    expect(delta.percent).toBeNull();
  });

  it('持平给 flat 与 0 百分比', () => {
    const delta = toDelta(27, 27);
    expect(delta.direction).toBe('flat');
    expect(delta.percent).toBe(0);
  });

  it('百分比格式化带正负号与一位小数', () => {
    expect(formatPercent(34.4)).toBe('+34.4%');
    expect(formatPercent(-14.3)).toBe('-14.3%');
    expect(formatPercent(0)).toBe('0.0%');
  });
});
