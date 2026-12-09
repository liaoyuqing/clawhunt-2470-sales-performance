// 金额格式化：数据库与接口一律用「分」存整数，只有展示层做千分位格式化。

const GROUP_SEPARATOR = /\B(?=(\d{3})+(?!\d))/g;

/** 分 → 元（千分位字符串，必要时保留两位小数）。1234567890 → "12,345,678.90" */
export function formatCents(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const yuan = Math.floor(abs / 100);
  const minor = abs % 100;
  const yuanText = String(yuan).replace(GROUP_SEPARATOR, ',');
  const text = minor === 0 ? yuanText : yuanText + '.' + String(minor).padStart(2, '0');
  return (negative ? '-' : '') + text;
}

/** 分 → 人民币展示串（带符号与货币符号）；负数形如 -¥320,000 */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  return sign + '¥' + formatCents(Math.abs(cents));
}

/** 个数（合同数、工位数）加千分位，不带小数 */
export function formatCount(value: number): string {
  return String(Math.trunc(value)).replace(GROUP_SEPARATOR, ',');
}
