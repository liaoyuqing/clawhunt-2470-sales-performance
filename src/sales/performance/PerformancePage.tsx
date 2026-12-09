/**
 * 业绩看板页 /sales/performance
 *
 * 顶部：周期类型（月 / 季 / 年）+ 统计周期；主管与会所负责人额外有范围切换（本人 / 团队 / 会所），
 * 顾问视角不渲染范围控件（顾问固定按本人口径）。
 * 主体：3 张指标卡 + 口径说明 + 排行榜 + 12 周期趋势 + 计入业绩的合同列表。
 *
 * 权限与数据边界：角色只来自接口返回的登录态（http 模式忽略 ?view=），
 * 汇总值与明细全部由接口返回，页面不做本地过滤；统计范围以接口回传的 scope 为准。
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
import { assertRuntimeConfig, dataSource, isDemoRoleOverrideEnabled, resolveViewer } from './session';
import type { PerformanceData, PeriodType, Scope, Viewer } from './types';

type LoadState =
  | { status: 'loading'; data: PerformanceData | null }
  | { status: 'ready'; data: PerformanceData }
  | { status: 'error'; data: null; message: string };

export interface PerformancePageProps {
  /** 覆盖登录人（测试用）；不传时 mock 模式从地址栏 ?view= 解析，http 模式等接口返回。 */
  viewerOverride?: Viewer;
}

function defaultScopeFor(role: Viewer['role']): Scope {
  if (role === 'club_leader') return 'club';
  if (role === 'supervisor') return 'team';
  return 'self';
}

export function PerformancePage({ viewerOverride }: PerformancePageProps) {
  // 生产构建配 mock 源时拒绝渲染，避免 ?view= 演示身份进入生产。
  assertRuntimeConfig();
  const httpMode = dataSource() === 'http';
  const demoMode = isDemoRoleOverrideEnabled();
  // 演示模式从 URL 取身份；真实模式不读 URL，等接口返回登录人。
  const presetViewer = useMemo(() => {
    if (viewerOverride) return viewerOverride;
    return demoMode ? resolveViewer(window.location.search) : null;
  }, [viewerOverride, demoMode]);
  const [periodType, setPeriodType] = useState<PeriodType>('month');
  const [period, setPeriod] = useState<string>(latestPeriod('month'));
  // 用户显式选择的统计范围意向；实际可见范围以接口返回的 scope 为准。
  const [requestedScope, setRequestedScope] = useState<Scope | null>(null);
  const [state, setState] = useState<LoadState>({ status: 'loading', data: null });
  const [reloadToken, setReloadToken] = useState(0);

  // http 模式：角色只认接口返回的登录态；mock 模式：?view= 覆盖接口桩默认身份。
  const viewer = useMemo(() => {
    if (viewerOverride) return viewerOverride;
    if (httpMode) {
      // 真实模式：角色只取接口返回的登录态，URL 参数被忽略；缺角色时 throw 拒绝渲染。
      return state.data ? resolveViewer(window.location.search, state.data.viewer.role) : null;
    }
    return presetViewer ?? state.data?.viewer ?? null;
  }, [viewerOverride, httpMode, presetViewer, state.data]);
  const showScopeSwitch = viewer ? canSwitchScope(viewer.role) : false;
  const scopeHint: Scope = requestedScope ?? (viewer ? defaultScopeFor(viewer.role) : 'self');
  const effectiveScope: Scope = state.data?.scope ?? scopeHint;
  const requestScope: Scope | undefined = httpMode ? requestedScope ?? undefined : scopeHint;

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    setState((previous) => ({ status: 'loading', data: previous.data }));
    fetchPerformance(
      {
        viewer: httpMode ? undefined : presetViewer ?? undefined,
        periodType,
        period,
        scope: requestScope,
      },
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
  }, [httpMode, presetViewer, periodType, period, requestScope, reloadToken]);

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
            {viewer
              ? '当前登录：' +
                viewer.name +
                '（' +
                ROLE_LABELS[viewer.role] +
                '）' +
                (periodLabelText ? ' · 统计周期 ' + periodLabelText : '')
              : '正在校验登录态…'}
          </p>
        </div>
        <PeriodToolbar
          periodType={periodType}
          period={period}
          scope={effectiveScope}
          showScopeSwitch={showScopeSwitch}
          onPeriodTypeChange={handlePeriodTypeChange}
          onPeriodChange={setPeriod}
          onScopeChange={setRequestedScope}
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
