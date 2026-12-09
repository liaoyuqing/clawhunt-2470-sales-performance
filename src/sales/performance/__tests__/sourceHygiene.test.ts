import { describe, expect, it } from 'vitest';

// 以源码原文断言「前端不做聚合计算」：组件与页面不得出现 reduce 求和，
// 求和只允许发生在模拟后端的接口桩里。
const UI_SOURCES = import.meta.glob(['../components/*.tsx', '../PerformancePage.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const MOCK_SOURCE = import.meta.glob('../api/mockData.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function fileName(key: string): string {
  const parts = key.split('/');
  return parts[parts.length - 1];
}

describe('前端不做聚合计算的源码约束', () => {
  it('展示组件与页面里不出现 reduce 求和', () => {
    // 7 个展示组件 + 1 个页面容器
    expect(Object.keys(UI_SOURCES)).toHaveLength(8);
    for (const [key, text] of Object.entries(UI_SOURCES)) {
      expect(text.includes('.reduce('), fileName(key) + ' 不应包含 .reduce(').toBe(false);
    }
  });

  it('金额求和只发生在接口桩（模拟后端聚合）里', () => {
    const mock = Object.values(MOCK_SOURCE)[0] as string;
    expect(mock.includes('.reduce(')).toBe(true);
  });

  it('页面只通过 fetchPerformance 取数，不直接读 mock', () => {
    const page = Object.entries(UI_SOURCES).find(([key]) => key.endsWith('PerformancePage.tsx'));
    expect(page).toBeDefined();
    expect(page![1]).toContain('fetchPerformance');
    expect(page![1]).not.toContain('createMockPerformance');
  });
});
