import type { PeriodType, Scope, ViewerRole } from './types';

// 口径说明为业务约定原文，逐字固定，不做任何改写或换行合并。
export const CALIBER_NOTE =
  '签约额 = 合同首年金额，按签署完成日计入，不含押金；回款与开票不在此统计';

export const PERIOD_TYPE_OPTIONS: { label: string; value: PeriodType }[] = [
  { label: '月', value: 'month' },
  { label: '季', value: 'quarter' },
  { label: '年', value: 'year' },
];

export const SCOPE_OPTIONS: { label: string; value: Scope }[] = [
  { label: '本人', value: 'self' },
  { label: '团队', value: 'team' },
  { label: '会所', value: 'club' },
];

export const ROLE_LABELS: Record<ViewerRole, string> = {
  consultant: '顾问',
  supervisor: '主管',
  club_leader: '会所负责人',
};

/** 只有主管与会所负责人可以切换统计范围；顾问固定为本人。 */
export function canSwitchScope(role: ViewerRole): boolean {
  return role === 'supervisor' || role === 'club_leader';
}
