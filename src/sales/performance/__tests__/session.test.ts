import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertRuntimeConfig, dataSource, isDemoRoleOverrideEnabled, resolveViewer } from '../session';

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
  it('生产构建忽略 ?view=，角色只认后端登录态', () => {
    const prod = { DEV: false, PROD: true, VITE_DATA_SOURCE: 'http' };
    expect(isDemoRoleOverrideEnabled(prod)).toBe(false);
    expect(resolveViewer('?view=supervisor', 'consultant', prod).role).toBe('consultant');
    expect(() => resolveViewer('?view=supervisor', undefined, prod)).toThrow('未从登录态取得角色，拒绝渲染');
  });

  it('开发构建下 ?view=supervisor 正常切换演示身份', () => {
    const dev = { DEV: true, VITE_DATA_SOURCE: 'mock' };
    expect(isDemoRoleOverrideEnabled(dev)).toBe(true);
    expect(resolveViewer('?view=supervisor', undefined, dev).role).toBe('supervisor');
  });

  it('生产构建配 mock 源拒绝启动，配 http 源放行', () => {
    expect(() => assertRuntimeConfig({ PROD: true, VITE_DATA_SOURCE: 'mock' })).toThrow('生产构建禁止使用 mock 演示数据源');
    expect(() => assertRuntimeConfig({ PROD: true, VITE_DATA_SOURCE: 'http' })).not.toThrow();
    expect(() => assertRuntimeConfig({ DEV: true, VITE_DATA_SOURCE: 'mock' })).not.toThrow();
  });
});