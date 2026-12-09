import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Leaderboard } from '../components/Leaderboard';
import type { LeaderboardRow } from '../types';

const ROWS: LeaderboardRow[] = [
  { rank: 1, consultantId: 'c-01', consultantName: '陈屿', signedAmount: 120000000, contractCount: 4, workstationCount: 9, isSelf: false },
  { rank: 2, consultantId: 'c-02', consultantName: '周启', signedAmount: 96000000, contractCount: 3, workstationCount: 7, isSelf: false },
  { rank: 3, consultantId: 'c-04', consultantName: '苏禾', signedAmount: 88000000, contractCount: 3, workstationCount: 6, isSelf: false },
  { rank: 4, consultantId: 'c-03', consultantName: '林墨', signedAmount: 68000000, contractCount: 2, workstationCount: 5, isSelf: true },
  { rank: 5, consultantId: 'c-05', consultantName: '何砚', signedAmount: 45000000, contractCount: 1, workstationCount: 3, isSelf: false },
];

describe('签约排行榜', () => {
  it('列出名次 / 顾问 / 签约额 / 合同数 / 工位数 五列', () => {
    render(<Leaderboard rows={ROWS} />);
    ['名次', '顾问', '签约额', '合同数', '工位数'].forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  it('前三名使用奖牌图标，第四名起显示纯数字', () => {
    render(<Leaderboard rows={ROWS} />);
    const medals = screen.getAllByTestId('rank-medal');
    expect(medals).toHaveLength(3);
    expect(medals.map((item) => item.getAttribute('data-rank'))).toEqual(['1', '2', '3']);
    const numbers = screen.getAllByTestId('rank-number');
    expect(numbers).toHaveLength(2);
    expect(numbers[0]).toHaveTextContent('4');
    expect(numbers[1]).toHaveTextContent('5');
  });

  it('本人所在行高亮且只有一行（AC2）', () => {
    const { container } = render(<Leaderboard rows={ROWS} />);
    const highlighted = container.querySelectorAll('tr.perf-row--self');
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]).toHaveTextContent('林墨');
    expect(screen.getByTestId('consultant-c-03')).toHaveTextContent('本人');
  });

  it('签约额按千分位展示人民币', () => {
    render(<Leaderboard rows={ROWS} />);
    expect(screen.getByTestId('leaderboard-amount-c-01')).toHaveTextContent('¥1,200,000');
  });

  it('名次按签约额降序与数据一致', () => {
    render(<Leaderboard rows={ROWS} />);
    expect(screen.getByTestId('rank-cell-c-01')).toHaveTextContent('第 1 名');
    expect(screen.getByTestId('rank-cell-c-05')).toHaveTextContent('第 5 名');
  });
});
