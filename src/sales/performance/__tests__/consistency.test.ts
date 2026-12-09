import { describe, expect, it } from 'vitest';
import { createMockPerformance } from '../api/mockData';
import { latestPeriod } from '../periods';
import type { PeriodType, Scope, Viewer } from '../types';

const VIEWER: Viewer = { id: 'c-02', name: '周启', role: 'club_leader' };
const SCOPES: Scope[] = ['self', 'team', 'club'];
const TYPES: PeriodType[] = ['month', 'quarter', 'year'];

describe('指标、榜单与合同明细的口径一致性（同一接口返回）', () => {
  it('合同明细净额、榜单合计与签约额卡片三者相等，合同数等于签约合同条数', () => {
    for (const scope of SCOPES) {
      for (const periodType of TYPES) {
        const data = createMockPerformance({
          viewer: VIEWER,
          periodType,
          period: latestPeriod(periodType),
          scope,
        });
        const contractNet = data.contracts.reduce((total, contract) => total + contract.firstYearAmount, 0);
        const leaderboardTotal = data.leaderboard.reduce((total, row) => total + row.signedAmount, 0);
        const signCount = data.contracts.filter((contract) => contract.kind === 'sign').length;
        expect(contractNet, scope + '/' + periodType + ' 合同净额').toBe(data.metrics[0].current);
        expect(leaderboardTotal, scope + '/' + periodType + ' 榜单合计').toBe(data.metrics[0].current);
        expect(signCount, scope + '/' + periodType + ' 签约合同数').toBe(data.metrics[1].current);
        expect(data.contracts.some((contract) => contract.kind === 'rollback' && contract.firstYearAmount < 0)).toBe(true);
      }
    }
  });
});
