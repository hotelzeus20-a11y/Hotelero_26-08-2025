import React from 'react';
import * as ReactRouterDom from 'react-router-dom';
import { NAV_ITEMS } from '../constants';
import { cn } from '../utils/cn';
import {
    LogoIcon,
    GridIcon,
    ChipIcon,
    BedIcon,
    BoxIcon,
    ClipboardListIcon,
    UsersIcon,
    BuildingOfficeIcon,
    BellIcon,
    CogIcon,
} from './Icons';

const { NavLink } = ReactRouterDom;

const NAV_ICONS: { [key: string]: React.FC<{className?: string}> } = {
    'Dashboard': GridIcon,
    'Orquestador IA': ChipIcon,
    'Habitaciones': BedIcon,
    'Inventario': BoxIcon,
    'Tareas': ClipboardListIcon,
    'Empleados': UsersIcon,
    'Departamentos': BuildingOfficeIcon,
    'Notificaciones': BellIcon,
    'Ajustes': CogIcon,
};

const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-ui-surface text-text-primary flex flex-col flex-shrink-0 border-r border-ui-border">
      {/* Header */}
      <div className="h-20 flex items-center px-6 gap-3">
        <div className="bg-brand-primary p-2 rounded-lg">
            <LogoIcon className="w-6 h-6 text-white" />
        </div>
        <div>
            <NavLink to="/dashboard" className="text-lg font-bold text-text-primary hover:text-brand-primary transition-colors">
                HoteleroPro
            </NavLink>
            <p className="text-xs text-text-muted">v3.0</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-2">
        {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.name];
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200',
                    isActive
                      ? 'bg-brand-primary-light text-brand-primary'
                      : 'text-text-secondary hover:text-text-primary hover:bg-ui-background'
                  )
                }
              >
                {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
                <span className="flex-1">{item.name}</span>
                {item.status === 'active' && <span className="w-2 h-2 bg-warning-DEFAULT rounded-full"></span>}
                {item.badge && <span className="bg-danger-DEFAULT text-white text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full">{item.badge}</span>}
              </NavLink>
            );
        })}
      </nav>

      {/* Footer */}
      <div className="p-6 mt-auto">
        <div className="p-4 rounded-lg bg-ui-background text-center">
            <p className="text-sm font-semibold text-text-primary">Orquestador IA</p>
            <p className="text-xs text-text-muted mt-1 mb-3">¿Necesitas ayuda? Pregúntale a nuestro asistente.</p>
            <NavLink to="/assistant" className="w-full block text-center px-3 py-2 rounded-md text-sm font-semibold bg-brand-secondary text-white hover:bg-brand-secondary/90 transition-all">
                Abrir Asistente
            </NavLink>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
