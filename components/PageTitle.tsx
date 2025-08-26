import React from 'react';

interface PageTitleProps {
  title: string;
  subtitle: string;
}

const PageTitle: React.FC<PageTitleProps> = ({ title, subtitle }) => {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-brand-dark">{title}</h1>
      <p className="text-base text-gray-600 mt-1">{subtitle}</p>
    </div>
  );
};

export default PageTitle;
