import React from 'react';
import { cn } from '../utils/cn';
import Card from './ui/Card';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string; // Tailwind bg color class e.g., 'bg-blue-100'
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, color = 'bg-ui-background' }) => {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className={cn("flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-lg", color)}>
        {icon}
      </div>
      <div className="flex-1 overflow-hidden">
        <p className="text-sm text-text-secondary font-medium truncate">{title}</p>
        <p className="text-2xl font-bold text-text-primary tracking-tight">{value}</p>
      </div>
    </Card>
  );
};

export default DashboardCard;