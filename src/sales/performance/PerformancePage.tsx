/**
 * 业绩看板页 /sales/performance
 *
 * 顶部：周期类型（月 / 季 / 年）+ 统计周期；主管与会所负责人额外有范围切换（本人 / 团队 / 会所），
 * 顾问视角不渲染范围控件（顾问固定按本人口径）。
 * 主体：3 张指标卡 + 口径说明 + 排行榜 + 12 周期趋势 + 计入业绩的合同列表。
 * 所有汇总值都取自接口（fetchPerformance），组件里不做任何求和。
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from 'tdesign-react';
import { fetchPerformance } from './api/performanceApi';
import { ContractTable } from './components/ContractTable';
import { Leaderboard } from './components/Leaderboard';
import { MetricCards } from './components/MetricCards';
import { PeriodToolbar } from './components/PeriodToolbar';
import { TrendChart } from './components/TrendChart';
import { CALIBER_NOTE, canSwitchScope, ROLE_LABELS } from './constants';
import { latestPeriod } from './periods';
import { resolveViewer } from './session';
import type { PerformanceData, PeriodType, Scope, Viewer } from './types';

type LoadState =
  | { status: 'loading'; data: PerformanceData | null }
  | { status: 'ready'; data: PerformanceData }
  | { status: 'error'; data: null; message: string };

export interface PerformancePageProps {
  /** 覆盖登录人（测试与演示用）；不传则从地址栏 ?view= 解析。 */
  viewerOverride?: Viewer;
}

function defaultScopeFor(role: Viewer['role']): Scope {
  if (role === 'club_leader') return 'club';
  if (role === 'supervisor') return 'team';
  return 'self';
}

export function PerformancePage({ viewerOverride }: PerformancePageProps) {
  const viewer = useMemo(
    () => viewerOverride ?? resolveViewer(window.location.search),
    [viewerOverride],
  );
  const [periodType, setPeriodType] = useState<PeriodType>('month');
  const [period, setPeriod] = useState<string>(latestPeriod('month'));
  const [scope, setScope] = useState<Scope>(defaultScopeFor(viewer.role));
  const [state, setState] = useState<LoadState>({ status: 'loading', data: null });
  const [reloadToken, setReloadToken] = useState(0);

  const showScopeSwitch = canSwitchScope(viewer.role);
  const effectiveScope: Scope = showScopeSwitch ? scope : 'self';

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    setState((previous) => ({ status: 'loading', data: previous.data }));
    fetchPerformance(
      { viewer, periodType, period, scope: effectiveScope },
      controller.signal,
    )
      .then((data) => {
        if (!alive) return;
        setState({ status: 'ready', data });
      })
      .catch((error: unknown) => {
        if (!alive) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        const message = error instanceof Error ? error.message : '未知错误';
        setState({ status: 'error', data: null, message });
      });
    return () => {
      alive = false;
      controller.abort();
    };
  }, [viewer, periodType, period, effectiveScope, reloadToken]);

  const handlePeriodTypeChange = useCallback((next: PeriodType) => {
    setPeriodType(next);
    setPeriod(latestPeriod(next));
  }, []);

  const reload = useCallback(() => setReloadToken((value) => value + 1), []);

  const periodLabelText = state.data?.periodLabel ?? '';

  return (
    <div className="perf-page" data-testid="sales-performance-page">
      <header className="perf-header">
        <div className="perf-header__title">
          <h1 className="perf-title">业绩看板</h1>
          <p className="perf-subtitle" data-testid="viewer-line">
            当前登录：{viewer.name}（{ROLE_LABELS[viewer.role]}）
            {periodLabelText ? ' · 统计周期 ' + periodLabelText : null}
          </p>
        </div>
        <PeriodToolbar
          periodType={periodType}
          period={period}
          scope={effectiveScope}
          showScopeSwitch={showScopeSwitch}
          onPeriodTypeChange={handlePeriodTypeChange}
          onPeriodChange={setPeriod}
          onScopeChange={setScope}
        />
      </header>

      {state.status === 'loading' && !state.data ? (
        <div className="perf-state" data-testid="loading-state">
          正在加载业绩数据…
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div className="perf-state perf-state--error" data-testid="error-state">
          <span>业绩数据加载失败：{state.message}</span>
          <Button size="small" theme="primary" variant="outline" onClick={reload}>
            重新加载
          </Button>
        </div>
      ) : null}

      {state.data ? (
        <>
          <MetricCards metrics={state.data.metrics} />
          <p className="perf-caliber" data-testid="caliber-note">
            {CALIBER_NOTE}
          </p>
          <Leaderboard rows={state.data.leaderboard} />
          <TrendChart points={state.data.trend} />
          <ContractTable rows={state.data.contracts} />
        </>
      ) : null}
    </div>
  );
}
