import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContractTable } from '../components/ContractTable';
import type { ContractRow } from '../types';

const ROWS: ContractRow[] = [
  {
    id: 'ct-1',
    contractNo: 'HT-2026-12-1001',
    companyName: '示例·东屿能源科技',
    signedAt: '2026-12-03 10:24',
    firstYearAmount: 128600000,
    kind: 'sign',
  },
  {
    id: 'ct-2',
    contractNo: 'HT-2026-12-1008',
    companyName: '示例·青柠智能装备',
    signedAt: '2026-12-11 15:06',
    firstYearAmount: 64000000,
    kind: 'sign',
  },
  {
    id: 'ct-rollback-1',
    contractNo: 'HT-2026-12-0117（冲回）',
    companyName: '示例·云栖数据服务',
    signedAt: '2026-12-19 11:40',
    firstYearAmount: -32000000,
    kind: 'rollback',
  },
];

describe('计入业绩的合同列表', () => {
  it('列出合同编号 / 企业名 / 签署完成时间 / 首年金额 / 类型 五列', () => {
    render(<ContractTable rows={ROWS} />);
    ['合同编号', '企业名', '签署完成时间', '首年金额', '类型'].forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  it('类型区分为签约与冲回', () => {
    render(<ContractTable rows={ROWS} />);
    expect(screen.getByTestId('contract-kind-ct-1')).toHaveTextContent('签约');
    expect(screen.getByTestId('contract-kind-ct-rollback-1')).toHaveTextContent('冲回');
  });

  it('冲回行金额为红色负数（AC3）', () => {
    render(<ContractTable rows={ROWS} />);
    const amount = screen.getByTestId('contract-amount-ct-rollback-1');
    expect(amount).toHaveTextContent('-¥320,000');
    expect(amount.className).toContain('perf-amount--rollback');
    expect(amount).toHaveAttribute('data-kind', 'rollback');
  });

  it('签约行金额为正数且不带冲回样式', () => {
    render(<ContractTable rows={ROWS} />);
    const amount = screen.getByTestId('contract-amount-ct-1');
    expect(amount).toHaveTextContent('¥1,286,000');
    expect(amount.className).not.toContain('perf-amount--rollback');
  });

  it('签署完成时间按 YYYY-MM-DD HH:mm 原样展示', () => {
    render(<ContractTable rows={ROWS} />);
    expect(screen.getByTestId('contract-signedat-ct-1')).toHaveTextContent('2026-12-03 10:24');
  });

  it('行数据与入参一一对应（不做二次聚合）', () => {
    const { container } = render(<ContractTable rows={ROWS} />);
    const bodyRows = container.querySelectorAll('tbody tr');
    expect(bodyRows).toHaveLength(ROWS.length);
    const firstRow = within(bodyRows[0] as HTMLElement);
    expect(firstRow.getByText('HT-2026-12-1001')).toBeInTheDocument();
  });
});
