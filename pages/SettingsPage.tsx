import React from 'react';
import PageLayout from '../components/PageLayout';
import Card, { CardContent } from '../components/ui/Card';

const SettingsPage: React.FC = () => {
  return (
    <PageLayout>
        <Card>
            <CardContent>
                <div className="border-t border-slate-200/80 pt-4">
                     <p className="text-slate-500">
                        Esta sección te permitirá personalizar varios aspectos de Hotelero Pro, tales como:
                    </p>
                    <ul className="list-disc list-inside text-slate-500 mt-2 space-y-1">
                      <li>Gestión de usuarios y roles</li>
                      <li>Información del hotel y branding</li>
                      <li>Preferencias de notificación</li>
                      <li>Ajustes de integración (ej. pasarelas de pago)</li>
                      <li>Opciones de copia de seguridad y exportación de datos</li>
                    </ul>
                    <p className="text-slate-500 mt-4">
                      Actualmente, estos ajustes están en desarrollo. ¡Vuelve pronto para ver las actualizaciones!
                    </p>
                </div>
            </CardContent>
        </Card>
    </PageLayout>
  );
};

export default SettingsPage;
