// 登录态解析与运行配置守卫。
// 演示身份覆盖（?view=）只在开发构建 + mock 数据源下生效；生产构建一律忽略 URL 身份，
// 角色只能来自接口返回的登录态；生产构建配 mock 源会直接拒绝启动，避免演示数据流入生产。
import type { Viewer, ViewerRole } from './types';

export type DataSource = 'mock' | 'http';

/** 运行期配置的最小形状，便于测试显式传入 DEV / PROD / VITE_DATA_SOURCE。 */
export interface RuntimeEnv {
  DEV?: boolean;
  PROD?: boolean;
  VITE_DATA_SOURCE?: string;
}

/** 数据源由构建期环境变量 VITE_DATA_SOURCE 决定，缺省 mock（仅开发与演示）。 */
export function dataSource(env: RuntimeEnv = import.meta.env): DataSource {
  return env.VITE_DATA_SOURCE === 'http' ? 'http' : 'mock';
}

/** 仅开发构建且 mock 演示数据源允许用 ?view= 覆盖角色；生产构建必须由后端登录态决定。 */
export function isDemoRoleOverrideEnabled(env: RuntimeEnv = import.meta.env): boolean {
  return env.DEV === true && dataSource(env) !== 'http';
}

/** 生产构建禁止 mock 演示数据源：要么显式配置 http 数据源，要么不要发布该构建。 */
export function assertRuntimeConfig(env: RuntimeEnv = import.meta.env): void {
  if (env.PROD === true && dataSource(env) === 'mock') {
    throw new Error('生产构建禁止使用 mock 演示数据源：请设置 VITE_DATA_SOURCE=http 后重新构建');
  }
}

export const VIEWER_PRESETS: Record<ViewerRole, Viewer> = {
  consultant: { id: 'c-03', name: '林墨', role: 'consultant' },
  supervisor: { id: 'c-01', name: '陈屿', role: 'supervisor' },
  club_leader: { id: 'c-02', name: '周启', role: 'club_leader' },
};

export function viewerOfRole(role: ViewerRole): Viewer {
  return VIEWER_PRESETS[role];
}

const DEMO_VIEWS: Record<string, ViewerRole> = {
  consultant: 'consultant',
  supervisor: 'supervisor',
  club_leader: 'club_leader',
};

/**
 * 开发构建 + mock 源：?view=consultant|supervisor|club_leader 选择演示身份，默认顾问。
 * 其他情况（生产构建，或 http 数据源）：忽略 URL，只接受后端返回的角色；
 * 后端未给出角色时抛错，拒绝渲染。
 */
export function resolveViewer(
  search: string,
  backendRole?: ViewerRole,
  env: RuntimeEnv = import.meta.env,
): Viewer {
  if (!isDemoRoleOverrideEnabled(env)) {
    if (!backendRole) throw new Error('未从登录态取得角色，拒绝渲染');
    return VIEWER_PRESETS[backendRole];
  }
  const role = DEMO_VIEWS[new URLSearchParams(search).get('view') ?? ''];
  return VIEWER_PRESETS[role ?? 'consultant'];
}
