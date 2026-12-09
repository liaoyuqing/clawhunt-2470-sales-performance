import { afterEach, describe, expect, it, vi } from 'vitest';
import { dataSource, resolveViewer } from '../session';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('登录态与角色来源', () => {
  it('mock 模式下 ?view= 可选择演示身份，默认顾问', () => {
    expect(dataSource()).toBe('mock');
    expect(resolveViewer('')?.role).toBe('consultant');
    expect(resolveViewer('?view=supervisor')?.role).toBe('supervisor');
    expect(resolveViewer('?view=club_leader')?.role).toBe('club_leader');
  });

  it('http 模式忽略 URL 身份，角色只能来自接口返回', () => {
    vi.stubEnv('VITE_DATA_SOURCE', 'http');
    expect(dataSource()).toBe('http');
    expect(resolveViewer('?view=club_leader')).toBeNull();
    expect(resolveViewer('?view=supervisor')).toBeNull();
    expect(resolveViewer('')).toBeNull();
  });
});
