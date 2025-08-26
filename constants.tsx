import React from 'react';
import { NavItem } from './types';

// Icons are now defined directly in the Sidebar component to ensure an exact visual match.
// This constants file now only holds the navigation data structure.

export const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard', path: '/dashboard', subtitle: 'Vista general del hotel en tiempo real.' },
  { name: 'Orquestador IA', path: '/assistant', subtitle: 'Inteligencia artificial para gestión avanzada.', status: 'active' },
  { name: 'Habitaciones', path: '/rooms', subtitle: 'Gestiona el estado y la disponibilidad de las habitaciones.' },
  { name: 'Inventario', path: '/warehouse', subtitle: 'Controla el stock de suministros del hotel.' },
  { name: 'Tareas', path: '/cleaning', subtitle: 'Coordina las tareas de limpieza y mantenimiento.' },
  { name: 'Empleados', path: '/employees', subtitle: 'Gestiona el personal y sus roles.' },
  { name: 'Departamentos', path: '/departments', subtitle: 'Organiza los departamentos del hotel.' },
  { name: 'Notificaciones', path: '/notifications', subtitle: 'Revisa las últimas alertas y avisos.', badge: 3 },
  { name: 'Ajustes', path: '/settings', subtitle: 'Configura las preferencias de la aplicación.' },
];

// Re-exporting common action icons for use across pages
export const PencilIcon: React.FC<{ className?: string }> = ({ className }) => (
 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
);
export const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.144-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.057-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
);

export const GEMINI_MODEL_NAME = 'gemini-2.5-flash';