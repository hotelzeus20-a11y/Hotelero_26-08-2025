import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  as?: React.ElementType;
}

const Card: React.FC<CardProps> = ({ children, className, as: Component = 'div', ...props }) => {
  return (
    <Component className={cn('bg-ui-surface rounded-xl border border-ui-border shadow-card hover:shadow-card-hover transition-shadow duration-300', className)} {...props}>
      {children}
    </Component>
  );
};

export const CardHeader: React.FC<CardProps> = ({ children, className }) => (
  <div className={cn('px-6 py-4 border-b border-ui-border', className)}>
    {children}
  </div>
);

export const CardContent: React.FC<CardProps> = ({ children, className }) => (
  <div className={cn('p-6', className)}>
    {children}
  </div>
);

export const CardFooter: React.FC<CardProps> = ({ children, className }) => (
  <div className={cn('p-6 bg-ui-background border-t border-ui-border rounded-b-xl', className)}>
    {children}
  </div>
);

export default Card;