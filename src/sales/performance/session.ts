// 登录态解析：mock 模式允许用 ?view= 选择演示身份（仅供演示与截图脚本）；
// http 模式一律忽略 URL 中的身份参数，角色与可见范围只能来自接口返回的登录态，
// 避免通过地址栏伪造身份、越权查看他人或全所数据。
import type { Viewer, ViewerRole } from './types';

export type DataSource = 'mock' | 'http';

/** 数据源由构建期环境变量 VITE_DATA_SOURCE 决定，缺省 mock（演示）。 */
export function dataSource(): DataSource {
  return import.meta.env.VITE_DATA_SOURCE === 'http' ? 'http' : 'mock';
}

export const VIEWER_PRESETS: Record<ViewerRole, Viewer> = {
  consultant: { id: 'c-03', name: '林墨', role: 'consultant' },
  supervisor: { id: 'c-01', name: '陈屿', role: 'supervisor' },
  club_leader: { id: 'c-02', name: '周启', role: 'club_leader' },
};

export function viewerOfRole(role: ViewerRole): Viewer {
  return VIEWER_PRESETS[role];
}

/**
 * mock 模式：?view=consultant|supervisor|club_leader 选择演示身份，默认顾问。
 * http 模式：返回 null，页面必须等接口返回登录人后才渲染身份与范围控件。
 */
export function resolveViewer(search: string): Viewer | null {
  if (dataSource() === 'http') return null;
  const role = new URLSearchParams(search).get('view');
  if (role === 'supervisor') return VIEWER_PRESETS.supervisor;
  if (role === 'club_leader') return VIEWER_PRESETS.club_leader;
  return VIEWER_PRESETS.consultant;
}
