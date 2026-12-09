import { describe, expect, it } from 'vitest';

const INDEX = import.meta.glob('../../../../index.html', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const VITE_CONFIG = import.meta.glob('../../../../vite.config.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('内容安全策略（CSP）', () => {
  it('index.html 声明 Content-Security-Policy', () => {
    const html = Object.values(INDEX)[0] as string;
    expect(html).toContain('http-equiv="Content-Security-Policy"');
  });

  it('构建插件注入最小指令集，且后端源来自环境变量', () => {
    const config = Object.values(VITE_CONFIG)[0] as string;
    expect(config).toContain("default-src 'self'");
    expect(config).toContain("object-src 'none'");
    expect(config).toContain("base-uri 'self'");
    expect(config).toContain("frame-ancestors 'none'");
    expect(config).toContain('connect-src');
    expect(config).toContain('VITE_API_ORIGIN');
  });
});
