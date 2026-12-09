// 演示用登录态：从查询参数 ?view=consultant|supervisor|club_leader 取当前登录人。
// 对接点：生产环境改为从登录态 / 权限接口读取使用者与角色，本文件是唯一替换处。
import type { Viewer, ViewerRole } from './types';

const VIEWER_PRESETS: Record<ViewerRole, Viewer> = {
  consultant: { id: 'c-03', name: '林墨', role: 'consultant' },
  supervisor: { id: 'c-01', name: '陈屿', role: 'supervisor' },
  club_leader: { id: 'c-02', name: '周启', role: 'club_leader' },
};

export function resolveViewer(search: string): Viewer {
  const role = new URLSearchParams(search).get('view');
  if (role === 'supervisor') return VIEWER_PRESETS.supervisor;
  if (role === 'club_leader') return VIEWER_PRESETS.club_leader;
  return VIEWER_PRESETS.consultant;
}
