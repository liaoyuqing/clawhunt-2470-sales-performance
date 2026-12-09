// 登录态解析：mock 数据源允许用 ?view= 覆盖演示身份；http 数据源完全忽略 URL 身份参数，
// 角色只能来自接口返回的登录态，避免通过地址栏伪造身份、越权查看他人或全所数据。
import type { Viewer, ViewerRole } from './types';

export type DataSource = 'mock' | 'http';

/** 数据源由构建期环境变量 VITE_DATA_SOURCE 决定，缺省 mock（演示）。 */
export function dataSource(): DataSource {
  return import.meta.env.VITE_DATA_SOURCE === 'http' ? 'http' : 'mock';
}

/** 仅 mock 演示数据源允许用 ?view= 覆盖角色；接入真实后端时必须由后端登录态决定。 */
export function isDemoRoleOverrideEnabled(): boolean {
  return import.meta.env.VITE_DATA_SOURCE !== 'http';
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
 * 演示模式：?view=consultant|supervisor|club_leader 选择演示身份，默认顾问。
 * 真实模式：忽略 URL，只接受后端返回的角色；后端未给出角色时抛错，拒绝渲染。
 */
export function resolveViewer(search: string, backendRole?: ViewerRole): Viewer {
  if (!isDemoRoleOverrideEnabled()) {
    if (!backendRole) throw new Error('未从登录态取得角色，拒绝渲染');
    return VIEWER_PRESETS[backendRole];
  }
  const role = DEMO_VIEWS[new URLSearchParams(search).get('view') ?? ''];
  return VIEWER_PRESETS[role ?? 'consultant'];
}
