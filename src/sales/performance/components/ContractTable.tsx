import { Table, Tag } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { formatMoney } from '../money';
import type { ContractRow } from '../types';

const COLUMNS: PrimaryTableCol<ContractRow>[] = [
  {
    colKey: 'contractNo',
    title: '合同编号',
    width: 220,
    cell: ({ row }) => <span data-testid={'contract-no-' + row.id}>{row.contractNo}</span>,
  },
  {
    colKey: 'companyName',
    title: '企业名',
    cell: ({ row }) => <span data-testid={'contract-company-' + row.id}>{row.companyName}</span>,
  },
  {
    colKey: 'signedAt',
    title: '签署完成时间',
    width: 190,
    cell: ({ row }) => <span data-testid={'contract-signedat-' + row.id}>{row.signedAt}</span>,
  },
  {
    colKey: 'firstYearAmount',
    title: '首年金额',
    align: 'right',
    width: 180,
    cell: ({ row }) => {
      const rollback = row.firstYearAmount < 0;
      return (
        <span
          className={'perf-amount' + (rollback ? ' perf-amount--rollback' : '')}
          data-testid={'contract-amount-' + row.id}
          data-kind={row.kind}
        >
          {formatMoney(row.firstYearAmount)}
        </span>
      );
    },
  },
  {
    colKey: 'kind',
    title: '类型',
    width: 110,
    cell: ({ row }) => (
      <span data-testid={'contract-kind-' + row.id} data-kind={row.kind}>
        {row.kind === 'rollback' ? (
          <Tag size="small" theme="danger" variant="light">
            冲回
          </Tag>
        ) : (
          <Tag size="small" theme="success" variant="light">
            签约
          </Tag>
        )}
      </span>
    ),
  },
];

export interface ContractTableProps {
  rows: ContractRow[];
}

// 计入业绩的合同列表：冲回行金额为红色负数（形如 -¥203,000）。
export function ContractTable({ rows }: ContractTableProps) {
  return (
    <section className="perf-section" data-testid="contract-section">
      <header className="perf-section__head">
        <h2 className="perf-section__title">计入业绩的合同</h2>
        <span className="perf-section__hint">首年金额（分格式化为千分位）；冲回以红色负数展示</span>
      </header>
      <Table rowKey="id" data={rows} columns={COLUMNS} hover />
    </section>
  );
}
