// 周期键的生成与展示标签。周期键：月 2026-12 / 季 2026-Q4 / 年 2026。
import type { PeriodType } from './types';

export const ANCHOR_MONTH = 12;
export const ANCHOR_YEAR = 2026;

function pad2(value: number): string {
  return value < 10 ? '0' + value : String(value);
}

function parseMonth(period: string): { year: number; month: number } {
  const [year, month] = period.split('-').map(Number);
  return { year, month };
}

function parseQuarter(period: string): { year: number; quarter: number } {
  const [yearText, quarterText] = period.split('-Q');
  return { year: Number(yearText), quarter: Number(quarterText) };
}

/** 以 end 结尾、长度 count 的连续月周期（升序）。 */
export function monthPeriods(count: number, end: string = ANCHOR_YEAR + '-' + pad2(ANCHOR_MONTH)): string[] {
  let { year, month } = parseMonth(end);
  const out: string[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push(year + '-' + pad2(month));
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return out.reverse();
}

export function quarterPeriods(count: number, end: string = ANCHOR_YEAR + '-Q4'): string[] {
  let { year, quarter } = parseQuarter(end);
  const out: string[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push(year + '-Q' + quarter);
    quarter -= 1;
    if (quarter === 0) {
      quarter = 4;
      year -= 1;
    }
  }
  return out.reverse();
}

export function yearPeriods(count: number, end: number = ANCHOR_YEAR): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push(String(end - i));
  }
  return out.reverse();
}

export function periodsFor(type: PeriodType, count: number, end: string): string[] {
  if (type === 'month') return monthPeriods(count, end);
  if (type === 'quarter') return quarterPeriods(count, end);
  return yearPeriods(count, Number(end));
}

export function latestPeriod(type: PeriodType): string {
  if (type === 'month') return ANCHOR_YEAR + '-' + pad2(ANCHOR_MONTH);
  if (type === 'quarter') return ANCHOR_YEAR + '-Q4';
  return String(ANCHOR_YEAR);
}

/** 上一周期；平台自 2024 年起有数据，2024 年之前返回 null（变化显示「—」）。 */
export function previousPeriod(type: PeriodType, period: string): string | null {
  if (type === 'month') {
    const { year, month } = parseMonth(period);
    if (month === 1) return year - 1 + '-12';
    return year + '-' + pad2(month - 1);
  }
  if (type === 'quarter') {
    const { year, quarter } = parseQuarter(period);
    if (quarter === 1) return year - 1 + '-Q4';
    return year + '-Q' + (quarter - 1);
  }
  const yearNumber = Number(period);
  if (yearNumber <= 2024) return null;
  return String(yearNumber - 1);
}

const QUARTER_NAMES = ["一", "二", "三", "四"];

export function periodLabel(type: PeriodType, period: string): string {
  if (type === 'month') {
    const { year, month } = parseMonth(period);
    return year + ' 年 ' + month + ' 月';
  }
  if (type === 'quarter') {
    const { year, quarter } = parseQuarter(period);
    return year + ' 年第' + QUARTER_NAMES[quarter - 1] + '季度';
  }
  return period + ' 年';
}

export function periodOptions(type: PeriodType): { label: string; value: string }[] {
  const values = type === 'month' ? monthPeriods(12) : type === 'quarter' ? quarterPeriods(6) : yearPeriods(3);
  return values
    .map((value) => ({ value, label: periodLabel(type, value) }))
    .reverse();
}
