import { describe, expect, it } from 'vitest';
import { formatCents, formatCount, formatMoney } from '../money';

describe('金额格式化（分 → 千分位字符串）', () => {
  it('整元金额加千分位分隔符', () => {
    expect(formatCents(860000000)).toBe('8,600,000');
    expect(formatCents(123400000)).toBe('1,234,000');
  });

  it('不足一元时补两位小数', () => {
    expect(formatCents(1234567890)).toBe('12,345,678.90');
    expect(formatCents(5)).toBe('0.05');
  });

  it('零与负数保留符号', () => {
    expect(formatCents(0)).toBe('0');
    expect(formatCents(-32000000)).toBe('-320,000');
  });

  it('带货币符号展示，冲回为 -¥ 前缀', () => {
    expect(formatMoney(128600000)).toBe('¥1,286,000');
    expect(formatMoney(-32000000)).toBe('-¥320,000');
  });

  it('个数加千分位且不带小数', () => {
    expect(formatCount(18)).toBe('18');
    expect(formatCount(12345)).toBe('12,345');
  });
});
