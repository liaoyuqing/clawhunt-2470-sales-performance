import { RadioGroup, Select } from 'tdesign-react';
import { PERIOD_TYPE_OPTIONS, SCOPE_OPTIONS } from '../constants';
import { periodOptions } from '../periods';
import type { PeriodType, Scope } from '../types';

export interface PeriodToolbarProps {
  periodType: PeriodType;
  period: string;
  scope: Scope;
  /** 是否渲染「本人 / 团队 / 会所」范围切换：仅主管与会所负责人为 true。 */
  showScopeSwitch: boolean;
  onPeriodTypeChange: (type: PeriodType) => void;
  onPeriodChange: (period: string) => void;
  onScopeChange: (scope: Scope) => void;
}

export function PeriodToolbar(props: PeriodToolbarProps) {
  const { periodType, period, scope, showScopeSwitch } = props;
  return (
    <div className="perf-toolbar" data-testid="period-toolbar">
      <div className="perf-toolbar__group" data-testid="period-type-switch">
        <span className="perf-toolbar__label">周期类型</span>
        <RadioGroup
          variant="default-filled"
          value={periodType}
          options={PERIOD_TYPE_OPTIONS}
          onChange={(value) => props.onPeriodTypeChange(value as PeriodType)}
        />
      </div>
      <div className="perf-toolbar__group" data-testid="period-select">
        <span className="perf-toolbar__label">统计周期</span>
        <Select
          value={period}
          options={periodOptions(periodType)}
          onChange={(value) => props.onPeriodChange(String(value))}
        />
      </div>
      {showScopeSwitch ? (
        <div className="perf-toolbar__group" data-testid="scope-switch">
          <span className="perf-toolbar__label">统计范围</span>
          <RadioGroup
            variant="default-filled"
            value={scope}
            options={SCOPE_OPTIONS}
            onChange={(value) => props.onScopeChange(value as Scope)}
          />
        </div>
      ) : null}
    </div>
  );
}
