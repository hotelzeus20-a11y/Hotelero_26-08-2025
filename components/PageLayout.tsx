import React from 'react';
import * as ReactRouterDom from 'react-router-dom';
import { NAV_ITEMS } from '../constants';
import Header from './Header';

const { useLocation } = ReactRouterDom;

interface PageLayoutProps {
  children: React.ReactNode;
  actions?: React.ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children, actions }) => {
    const location = useLocation();
    const currentNavItem = NAV_ITEMS.find(item => item.path === location.pathname);

    const title = currentNavItem?.name || 'Hotelero Pro';
    const subtitle = currentNavItem?.subtitle || 'Bienvenido a su centro de control';

    return (
        <div className="p-6 lg:p-8">
            <Header title={title} subtitle={subtitle} actions={actions} />
            <div>
                {children}
            </div>
        </div>
    );
};

export default PageLayout;
