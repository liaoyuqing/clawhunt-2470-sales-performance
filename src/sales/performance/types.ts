// 业绩看板（/sales/performance）的领域类型。金额字段一律以「分」为整数单位，展示时才格式化。

export type PeriodType = 'month' | 'quarter' | 'year';
export type Scope = 'self' | 'team' | 'club';
export type ViewerRole = 'consultant' | 'supervisor' | 'club_leader';
export type DeltaDirection = 'up' | 'down' | 'flat';

export interface MetricDelta {
  direction: DeltaDirection;
  /** 相对上一周期的变化百分比；上一周期为 0 时为 null，界面显示「—」。 */
  percent: number | null;
}

export interface MetricValue {
  key: 'signedAmount' | 'contracts' | 'workstations';
  label: string;
  unit: 'currency' | 'count';
  /** 本期值（分 / 个），由接口返回，前端不做求和。 */
  current: number;
  /** 上一周期值（分 / 个），由接口返回。 */
  previous: number;
  delta: MetricDelta;
}

export type LeaderboardRow = {
  rank: number;
  consultantId: string;
  consultantName: string;
  /** 签约额（分） */
  signedAmount: number;
  contractCount: number;
  workstationCount: number;
  isSelf: boolean;
};

export interface TrendPoint {
  /** 周期键，如 2026-12 / 2026-Q4 / 2026 */
  period: string;
  /** 展示用标签，如「2026 年 12 月」 */
  label: string;
  /** 该周期签约额（分） */
  signedAmount: number;
}

export type ContractRow = {
  id: string;
  contractNo: string;
  companyName: string;
  /** 签署完成时间，格式 YYYY-MM-DD HH:mm */
  signedAt: string;
  /** 首年金额（分）；冲回为负数 */
  firstYearAmount: number;
  kind: 'sign' | 'rollback';
};

export interface Viewer {
  id: string;
  name: string;
  role: ViewerRole;
}

export interface PerformanceData {
  periodType: PeriodType;
  period: string;
  periodLabel: string;
  scope: Scope;
  viewer: Viewer;
  metrics: MetricValue[];
  leaderboard: LeaderboardRow[];
  /** 连续的 24 个周期，页面只渲染最近 12 个 */
  trend: TrendPoint[];
  contracts: ContractRow[];
}
