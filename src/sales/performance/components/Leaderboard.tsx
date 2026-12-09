import { Table, Tag } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { formatCount, formatMoney } from '../money';
import type { LeaderboardRow } from '../types';
import { hasMedal, MedalIcon } from './MedalIcon';

const COLUMNS: PrimaryTableCol<LeaderboardRow>[] = [
  {
    colKey: 'rank',
    title: '名次',
    width: 130,
    cell: ({ row }) => (
      <span className="perf-rank" data-testid={'rank-cell-' + row.consultantId}>
        {hasMedal(row.rank) ? (
          <MedalIcon rank={row.rank} />
        ) : (
          <span className="perf-rank__number" data-testid="rank-number">
            {row.rank}
          </span>
        )}
        <span className="perf-rank__text">第 {row.rank} 名</span>
      </span>
    ),
  },
  {
    colKey: 'consultantName',
    title: '顾问',
    cell: ({ row }) => (
      <span className="perf-consultant" data-testid={'consultant-' + row.consultantId}>
        {row.consultantName}
        {row.isSelf ? (
          <Tag size="small" theme="primary" variant="light" className="perf-self-tag">
            本人
          </Tag>
        ) : null}
      </span>
    ),
  },
  {
    colKey: 'signedAmount',
    title: '签约额',
    align: 'right',
    cell: ({ row }) => (
      <span className="perf-amount" data-testid={'leaderboard-amount-' + row.consultantId}>
        {formatMoney(row.signedAmount)}
      </span>
    ),
  },
  {
    colKey: 'contractCount',
    title: '合同数',
    align: 'right',
    width: 120,
    cell: ({ row }) => <span data-testid={'leaderboard-contracts-' + row.consultantId}>{formatCount(row.contractCount)}</span>,
  },
  {
    colKey: 'workstationCount',
    title: '工位数',
    align: 'right',
    width: 120,
    cell: ({ row }) => <span data-testid={'leaderboard-workstations-' + row.consultantId}>{formatCount(row.workstationCount)}</span>,
  },
];

export interface LeaderboardProps {
  rows: LeaderboardRow[];
}

// 排行榜：本人所在行通过 rowClassName 加 perf-row--self，整行浅蓝底 + 左侧强调条。
export function Leaderboard({ rows }: LeaderboardProps) {
  return (
    <section className="perf-section" data-testid="leaderboard">
      <header className="perf-section__head">
        <h2 className="perf-section__title">签约排行榜</h2>
        <span className="perf-section__hint">按签约额降序；前三名带奖牌，本人所在行高亮</span>
      </header>
      <Table
        rowKey="consultantId"
        data={rows}
        columns={COLUMNS}
        hover
        rowClassName={({ row }) => (row.isSelf ? 'perf-row--self' : '')}
      />
    </section>
  );
}
