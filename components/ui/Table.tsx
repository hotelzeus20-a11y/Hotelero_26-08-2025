import React from 'react';
import Card from './Card';
import { cn } from '../../utils/cn';

export const Table: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Card className="overflow-hidden p-0">
    <div className="overflow-x-auto">
      <table className="min-w-full leading-normal">
        {children}
      </table>
    </div>
  </Card>
);

export const TableHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-slate-50">
    <tr>{children}</tr>
  </thead>
);

export const TableHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <th className={cn('px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider', className)}>
    {children}
  </th>
);

export const TableBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tbody>{children}</tbody>
);

export const TableRow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <tr className={cn('hover:bg-slate-50 border-t border-slate-200/80', className)}>
    {children}
  </tr>
);

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
}

export const TableCell: React.FC<TableCellProps> = ({ children, className, ...props }) => (
  <td className={cn('px-5 py-4 text-sm', className)} {...props}>
    {children}
  </td>
);
