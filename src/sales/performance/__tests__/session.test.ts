import { afterEach, describe, expect, it, vi } from 'vitest';
import { dataSource, isDemoRoleOverrideEnabled, resolveViewer } from '../session';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('登录态与角色来源', () => {
  it('mock 模式下 ?view= 可选择演示身份，默认顾问', () => {
    expect(dataSource()).toBe('mock');
    expect(isDemoRoleOverrideEnabled()).toBe(true);
    expect(resolveViewer('').role).toBe('consultant');
    expect(resolveViewer('?view=supervisor').role).toBe('supervisor');
    expect(resolveViewer('?view=club_leader').role).toBe('club_leader');
  });

  it('http 模式完全忽略 URL 身份，缺少后端角色时抛错拒绝渲染', () => {
    vi.stubEnv('VITE_DATA_SOURCE', 'http');
    expect(dataSource()).toBe('http');
    expect(isDemoRoleOverrideEnabled()).toBe(false);
    expect(() => resolveViewer('?view=supervisor')).toThrow('未从登录态取得角色，拒绝渲染');
    expect(() => resolveViewer('?view=club_leader')).toThrow();
    expect(() => resolveViewer('')).toThrow();
  });

  it('http 模式只采用后端角色，URL 参数不参与判定', () => {
    vi.stubEnv('VITE_DATA_SOURCE', 'http');
    expect(resolveViewer('?view=club_leader', 'consultant').role).toBe('consultant');
    expect(resolveViewer('?view=consultant', 'club_leader').role).toBe('club_leader');
  });
});
