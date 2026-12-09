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
  it('index.html 直接声明 Content-Security-Policy 且包含最小指令集', () => {
    const html = Object.values(INDEX)[0] as string;
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain("default-src 'self'");
    expect(html).toContain("script-src 'self'");
    expect(html).toContain("style-src 'self' 'unsafe-inline'");
    expect(html).toContain("img-src 'self' data: blob:");
    expect(html).toContain("connect-src 'self'");
    expect(html).toContain("object-src 'none'");
    expect(html).toContain("base-uri 'self'");
    expect(html).toContain("frame-ancestors 'none'");
    expect(html).not.toContain('__CSP_POLICY__');
  });

  it('构建插件按环境变量追加后端源，仓库不写死主机名', () => {
    const config = Object.values(VITE_CONFIG)[0] as string;
    expect(config).toContain('VITE_API_ORIGIN');
    expect(config).toContain("connect-src 'self'");
    expect(config).toContain("img-src 'self' data: blob:");
  });
});
