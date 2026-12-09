// 演示数据（接口桩）：全部为虚构的会员企业、顾问姓名与金额，不含任何真实个人信息或企业信息。
// 聚合（签约额 = 范围内成员合同首年金额之和）在这里完成，模拟后端职责；页面只负责渲染接口返回值。
import { toDelta } from '../delta';
import { periodLabel, periodsFor, previousPeriod } from '../periods';
import type {
  ContractRow,
  LeaderboardRow,
  MetricValue,
  PerformanceData,
  PeriodType,
  Scope,
  TrendPoint,
  Viewer,
} from '../types';

interface Member {
  id: string;
  name: string;
}

const TEAM: Member[] = [
  { id: 'c-01', name: '陈屿' },
  { id: 'c-02', name: '周启' },
  { id: 'c-03', name: '林墨' },
  { id: 'c-04', name: '苏禾' },
  { id: 'c-05', name: '何砚' },
  { id: 'c-06', name: '许清' },
  { id: 'c-07', name: '沈亦' },
  { id: 'c-08', name: '郑岚' },
];

// 会所口径下另外两个团队的部分顾问（虚构）
const CLUB_OTHERS: Member[] = [
  { id: 'c-11', name: '唐可' },
  { id: 'c-12', name: '梁川' },
  { id: 'c-13', name: '宋知' },
  { id: 'c-14', name: '庞雨' },
];

const COMPANIES: string[] = [
  '示例·东屿能源科技',
  '示例·青柠智能装备',
  '示例·云栖数据服务',
  '示例·海隼物流',
  '示例·南屿生物',
  '示例·合川精密',
  '示例·星野文化',
  '示例·澄明环保',
];

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function unitRandom(seed: number, salt: number): number {
  let x = (seed ^ Math.imul(salt + 1, 2654435761)) >>> 0;
  x ^= x << 13;
  x >>>= 0;
  x ^= x >>> 17;
  x ^= x << 5;
  x >>>= 0;
  return x / 4294967296;
}

/** 某顾问在某周期的签约额（分），32 万 ~ 120 万元，取整到千元。 */
function amountOf(memberId: string, type: PeriodType, period: string): number {
  const seed = hashSeed(memberId + '|' + type + '|' + period);
  const ratio = unitRandom(seed, 1);
  const yuan = Math.round((320000 + ratio * 880000) / 1000) * 1000;
  return yuan * 100;
}

function countOf(memberId: string, type: PeriodType, period: string, salt: number, max: number): number {
  const seed = hashSeed(memberId + '|' + type + '|' + period + '|' + salt);
  return 1 + Math.floor(unitRandom(seed, salt) * max);
}

/** 某顾问某周期的签约合同份数（1 ~ 2 份），排行榜与明细共用同一口径。 */
function signContractsOf(memberId: string, type: PeriodType, period: string): number {
  const seed = hashSeed(memberId + '|sign|' + type + '|' + period);
  return 1 + Math.floor(unitRandom(seed, 31) * 2);
}

function membersForScope(scope: Scope, viewer: Viewer): Member[] {
  if (scope === 'self') {
    return TEAM.filter((member) => member.id === viewer.id);
  }
  if (scope === 'team') return TEAM;
  return [...TEAM, ...CLUB_OTHERS];
}

function buildLeaderboard(
  members: Member[],
  type: PeriodType,
  period: string,
  selfId: string,
): LeaderboardRow[] {
  const rows = members.map((member) => ({
    rank: 0,
    consultantId: member.id,
    consultantName: member.name,
    signedAmount: amountOf(member.id, type, period),
    contractCount: signContractsOf(member.id, type, period),
    workstationCount: countOf(member.id, type, period, 23, 6),
    isSelf: member.id === selfId,
  }));
  rows.sort((left, right) => right.signedAmount - left.signedAmount);
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

function sumAmount(rows: LeaderboardRow[]): number {
  return rows.reduce((total, row) => total + row.signedAmount, 0);
}

function sumCount(rows: LeaderboardRow[], key: "contractCount" | "workstationCount"): number {
  return rows.reduce((total, row) => total + row[key], 0);
}

function buildMetrics(current: LeaderboardRow[], previous: LeaderboardRow[]): MetricValue[] {
  const currentAmount = sumAmount(current);
  const previousAmount = sumAmount(previous);
  const currentContracts = sumCount(current, "contractCount");
  const previousContracts = sumCount(previous, "contractCount");
  const currentWorkstations = sumCount(current, "workstationCount");
  const previousWorkstations = sumCount(previous, "workstationCount");
  return [
    {
      key: 'signedAmount',
      label: '签约额（首年金额口径）',
      unit: 'currency',
      current: currentAmount,
      previous: previousAmount,
      delta: toDelta(currentAmount, previousAmount),
    },
    {
      key: 'contracts',
      label: '签约合同数',
      unit: 'count',
      current: currentContracts,
      previous: previousContracts,
      delta: toDelta(currentContracts, previousContracts),
    },
    {
      key: 'workstations',
      label: '签约工位数',
      unit: 'count',
      current: currentWorkstations,
      previous: previousWorkstations,
      delta: toDelta(currentWorkstations, previousWorkstations),
    },
  ];
}

function buildTrend(members: Member[], type: PeriodType, period: string): TrendPoint[] {
  const periods = periodsFor(type, 24, period);
  return periods.map((item) => ({
    period: item,
    label: periodLabel(type, item),
    signedAmount: members.reduce((total, member) => total + amountOf(member.id, type, item), 0),
  }));
}

function dayOf(seed: number, salt: number): number {
  return 2 + Math.floor(unitRandom(seed, salt) * 26);
}

function clockOf(seed: number, salt: number): string {
  const hour = 9 + Math.floor(unitRandom(seed, salt) * 9);
  const minute = Math.floor(unitRandom(seed, salt + 1) * 60);
  return String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
}

function periodDatePrefix(type: PeriodType, period: string, day: number): string {
  if (type === 'month') return period + '-' + String(day).padStart(2, '0');
  if (type === 'quarter') {
    const year = period.slice(0, 4);
    const quarter = Number(period.slice(6));
    const month = quarter * 3 - 2;
    return year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }
  return period + '-01-' + String(day).padStart(2, '0');
}

function contractNoFor(period: string, seq: number): string {
  return 'HT-' + period + '-' + String(1001 + seq * 7);
}

/** 把合同总额拆成 1~2 份，金额取整到千元，最后一份吸收余数。 */
function splitAmount(total: number, parts: number): number[] {
  if (parts <= 1) return [total];
  const first = Math.round((total * 0.6) / 100000) * 100000;
  return [first, total - first];
}

// 明细与汇总保持同一口径：每位顾问在期内有 1~2 份签约合同，金额之和等于其签约额；
// 榜首的一份合同有 20% 金额在期内被冲回，冲回行以负数单列，故签约行合计再减去冲回额仍等于该顾问签约额。
// 冲回不计入「签约合同数」。
function buildContracts(rows: LeaderboardRow[], type: PeriodType, period: string): ContractRow[] {
  const contracts: ContractRow[] = [];
  let seq = 0;
  rows.forEach((row, index) => {
    const seed = hashSeed(row.consultantId + '|contract|' + type + '|' + period);
    const company = COMPANIES[(hashSeed(row.consultantId) + index) % COMPANIES.length];
    const baseDay = dayOf(seed, 3);
    const signedAtOf = (offset: number): string =>
      periodDatePrefix(type, period, Math.min(28, baseDay + offset)) + ' ' + clockOf(seed, 5 + offset);
    const rollback =
      index === 0
        ? Math.max(100000, Math.round((row.signedAmount * 0.2) / 100000) * 100000)
        : 0;
    const amounts = splitAmount(row.signedAmount + rollback, signContractsOf(row.consultantId, type, period));
    amounts.forEach((amount, partIndex) => {
      const contractNo = contractNoFor(period, seq);
      const id = 'ct-' + row.consultantId + '-' + (partIndex + 1);
      contracts.push({
        id,
        contractNo,
        companyName: company,
        signedAt: signedAtOf(partIndex),
        firstYearAmount: amount,
        kind: 'sign',
      });
      if (partIndex === 0 && rollback > 0) {
        contracts.push({
          id: id + '-rollback',
          contractNo: contractNo + '（冲回）',
          companyName: company,
          signedAt: signedAtOf(partIndex),
          firstYearAmount: -rollback,
          kind: 'rollback',
        });
      }
      seq += 1;
    });
  });
  return contracts;
}

export interface MockQuery {
  viewer: Viewer;
  periodType: PeriodType;
  period: string;
  scope: Scope;
}

export function createMockPerformance(query: MockQuery): PerformanceData {
  const { viewer, periodType, period, scope } = query;
  const members = membersForScope(scope, viewer);
  const previous = previousPeriod(periodType, period);
  const currentRows = buildLeaderboard(members, periodType, period, viewer.id);
  const previousRows = previous ? buildLeaderboard(members, periodType, previous, viewer.id) : [];
  return {
    periodType,
    period,
    periodLabel: periodLabel(periodType, period),
    scope,
    viewer,
    metrics: buildMetrics(currentRows, previousRows),
    leaderboard: currentRows,
    trend: buildTrend(members, periodType, period),
    contracts: buildContracts(currentRows, periodType, period),
  };
}
