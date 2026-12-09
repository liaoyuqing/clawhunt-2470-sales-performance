// 名次奖牌图标：前三名用金 / 银 / 铜三色奖牌，第四名起显示纯数字（见 Leaderboard）。
const MEDAL_THEME: Record<number, { ring: string; body: string; ribbon: string; label: string }> = {
  1: { ring: '#c98a10', body: '#f5c542', ribbon: '#e0a52b', label: '金牌' },
  2: { ring: '#8d949c', body: '#cdd3da', ribbon: '#aab2bb', label: '银牌' },
  3: { ring: '#9b5a22', body: '#d08a4a', ribbon: '#b3712f', label: '铜牌' },
};

export interface MedalIconProps {
  rank: number;
}

export function MedalIcon({ rank }: MedalIconProps) {
  const theme = MEDAL_THEME[rank];
  if (!theme) return null;
  return (
    <svg
      className="perf-medal"
      width="22"
      height="22"
      viewBox="0 0 22 22"
      role="img"
      aria-label={'第 ' + rank + ' 名 ' + theme.label}
      data-testid="rank-medal"
      data-rank={rank}
    >
      <path d="M7 1 L11 8 L8 9.5 L4 2.5 Z" fill={theme.ribbon} />
      <path d="M15 1 L11 8 L14 9.5 L18 2.5 Z" fill={theme.ribbon} opacity="0.75" />
      <circle cx="11" cy="14" r="6.4" fill={theme.body} stroke={theme.ring} strokeWidth="1.4" />
      <text x="11" y="17.4" textAnchor="middle" fontSize="7" fontWeight="600" fill="#2b2f36">
        {rank}
      </text>
    </svg>
  );
}

export function hasMedal(rank: number): boolean {
  return Boolean(MEDAL_THEME[rank]);
}
