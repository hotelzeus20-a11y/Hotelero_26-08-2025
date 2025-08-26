import React from 'react';
import * as ReactRouterDom from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import ReservationsPage from './pages/ReservationsPage';
import RoomsPage from './pages/RoomsPage';
import CleaningPage from './pages/CleaningPage';
import RestaurantPage from './pages/RestaurantPage';
import EventsPage from './pages/EventsPage';
import WarehousePage from './pages/WarehousePage';
import AccountingPage from './pages/AccountingPage';
import GeminiAssistantPage from './pages/GeminiAssistantPage';
import SettingsPage from './pages/SettingsPage';
import EmployeesPage from './pages/EmployeesPage';
import DepartmentsPage from './pages/DepartmentsPage';

const { HashRouter, Routes, Route, Navigate } = ReactRouterDom;

// Placeholder component for sections under development
const ComingSoon: React.FC<{ section: string }> = ({ section }) => (
    <div className="flex items-center justify-center h-full p-8">
        <div className="text-center bg-white p-10 rounded-xl shadow-sm border border-slate-200/80">
            <h1 className="text-3xl font-bold text-slate-700">Próximamente</h1>
            <p className="text-slate-500 mt-2">La sección de {section} está en construcción.</p>
        </div>
    </div>
);


const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/reservations" element={<ReservationsPage />} />
              <Route path="/rooms" element={<RoomsPage />} />
              <Route path="/cleaning" element={<CleaningPage />} />
              <Route path="/restaurant" element={<RestaurantPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/warehouse" element={<WarehousePage />} />
              <Route path="/accounting" element={<AccountingPage />} />
              <Route path="/assistant" element={<GeminiAssistantPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Added routes for the new sidebar items */}
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/notifications" element={<ComingSoon section="Notificaciones" />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
