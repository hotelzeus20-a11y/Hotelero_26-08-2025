import React, { useMemo } from 'react';
import { useSheetData } from '../hooks/useSheetData';
import { Department, Employee, CleaningTask, TaskStatus } from '../types';
import Card from '../components/ui/Card';
import {
    BuildingOfficeIcon,
    UsersIcon,
    ClockIcon,
    CheckSquareIcon,
    ChartPieIcon,
    WrenchScrewdriverIcon,
    BedIcon,
    FireIcon,
    SparklesIcon,
    TicketIcon,
    TrendingUpIcon
} from '../components/Icons';
import { cn } from '../utils/cn';

// --- Helper Functions & Constants ---
const formatDate = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
};

const TODAY_STRING = formatDate(new Date());

const DEPT_VISUALS: { [key: string]: { icon: React.FC<any>, color: string, progress: string } } = {
    'Recepción': { icon: UsersIcon, color: 'text-blue-500', progress: 'bg-blue-500' },
    'Housekeeping': { icon: BedIcon, color: 'text-green-500', progress: 'bg-green-500' },
    'Cocina': { icon: FireIcon, color: 'text-orange-500', progress: 'bg-orange-500' },
    'Mantenimiento': { icon: WrenchScrewdriverIcon, color: 'text-red-500', progress: 'bg-red-500' },
    'Lavandería': { icon: SparklesIcon, color: 'text-purple-500', progress: 'bg-purple-500' },
    'Eventos': { icon: TicketIcon, color: 'text-yellow-500', progress: 'bg-yellow-500' },
    'Default': { icon: BuildingOfficeIcon, color: 'text-slate-500', progress: 'bg-slate-500' },
};


// --- Sub-Components for Readability ---

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; bgColor: string; }> = ({ icon, title, value, bgColor }) => (
    <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
        <div className={cn("p-3 rounded-lg", bgColor)}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-100 font-medium">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const DepartmentCard: React.FC<{ department: any }> = ({ department }) => {
    const visuals = DEPT_VISUALS[department.nombreArea] || DEPT_VISUALS.Default;
    const Icon = visuals.icon;

    const getStatus = (activeTasks: number): { text: string, classes: string } => {
        if (activeTasks > 5) return { text: 'Ocupado', classes: 'bg-red-100 text-red-700' };
        if (activeTasks > 0) return { text: 'Activo', classes: 'bg-green-100 text-green-700' };
        return { text: 'Normal', classes: 'bg-slate-100 text-slate-600' };
    };

    const status = getStatus(department.activeTasks);

    return (
        <Card className="p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-lg bg-slate-100", visuals.color)}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg">{department.nombreArea}</h3>
                </div>
                 <span className={cn('px-2.5 py-0.5 text-xs font-semibold rounded-full', status.classes)}>
                    {status.text}
                 </span>
            </div>

            <div className="flex items-center justify-around text-center">
                <div>
                    <p className="text-2xl font-bold text-slate-800">{department.employeeCount}</p>
                    <p className="text-xs text-slate-500">Empleados</p>
                </div>
                <div>
                    <p className="text-2xl font-bold text-slate-800">{department.activeTasks}</p>
                    <p className="text-xs text-slate-500">Tareas Activas</p>
                </div>
            </div>

            <div>
                 <div className="flex justify-between items-center text-sm mb-1">
                    <span className="font-medium text-gray-600">Eficiencia</span>
                    <span className="font-bold text-gray-900">{department.efficiency.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className={cn("rounded-full h-2", visuals.progress)} style={{width: `${department.efficiency}%`}}></div>
                </div>
            </div>

            <div className="border-t border-slate-200/80 pt-3 flex justify-between items-center text-sm">
                <p className="text-slate-500">Completadas hoy: <span className="font-semibold text-slate-700">{department.completedToday}</span></p>
                <a href="#" className="font-semibold text-primary-dark hover:text-primary transition-colors">
                    Ver detalles →
                </a>
            </div>
        </Card>
    );
};

const StatCardSkeleton = () => <div className="bg-white/10 p-4 rounded-xl animate-pulse h-[80px]"></div>;
const DepartmentCardSkeleton = () => <Card className="p-5 h-[220px] animate-pulse"><div className="w-full h-full bg-slate-100 rounded-lg"></div></Card>;


// --- Main Page Component ---
const DepartmentsPage: React.FC = () => {
    const { data: departments, isLoading: isLoadingDepts } = useSheetData<Department>('Área');
    const { data: employees, isLoading: isLoadingEmployees } = useSheetData<Employee>('Personal');
    const { data: tasks, isLoading: isLoadingTasks, error } = useSheetData<CleaningTask>('Tareas', { pollingInterval: 30000 });

    const isLoading = isLoadingDepts || isLoadingEmployees || isLoadingTasks;

    const processedData = useMemo(() => {
        if (isLoading) return { globalStats: null, departmentDetails: [] };

        const employeeMap = new Map(employees.map(e => [e.idEmpleado, e.idArea]));

        const departmentDetails = departments.map(dept => {
            const deptEmployees = employees.filter(e => e.idArea === dept.idArea);
            const deptEmployeeIds = new Set(deptEmployees.map(e => e.idEmpleado));

            const deptTasks = tasks.filter(t => deptEmployeeIds.has(t.responsableId));

            const completedTasks = deptTasks.filter(t => t.estado === TaskStatus.Completado);

            const activeTasks = deptTasks.length - completedTasks.length;

            const completedToday = completedTasks.filter(t => t.fechaVencimiento === TODAY_STRING).length;

            const efficiency = deptTasks.length > 0 ? (completedTasks.length / deptTasks.length) * 100 : 0;

            return {
                ...dept,
                employeeCount: deptEmployees.length,
                activeTasks,
                completedToday,
                efficiency,
            };
        });

        const totalActiveTasks = tasks.filter(t => t.estado !== TaskStatus.Completado).length;
        const totalCompletedToday = tasks.filter(t => t.estado === TaskStatus.Completado && t.fechaVencimiento === TODAY_STRING).length;
        const avgEfficiency = departmentDetails.length > 0
            ? departmentDetails.reduce((sum, dept) => sum + dept.efficiency, 0) / departmentDetails.length
            : 0;

        const globalStats = {
            totalEmployees: employees.length,
            totalActiveTasks,
            totalCompletedToday,
            avgEfficiency,
        };

        return { globalStats, departmentDetails };

    }, [isLoading, departments, employees, tasks]);

    return (
        <div className="p-6 lg:p-8 space-y-6">
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6 rounded-2xl shadow-lg shadow-indigo-500/30">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-lg"><ChartPieIcon className="w-8 h-8"/></div>
                    <div>
                        <h2 className="text-2xl font-bold">Gestión de Departamentos</h2>
                        <p className="text-sm text-indigo-100">Control y monitoreo de todas las áreas operativas</p>
                    </div>
                </div>
                 <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {isLoading || !processedData.globalStats ? (
                        Array.from({length: 4}).map((_, i) => <StatCardSkeleton key={i} />)
                    ) : (
                        <>
                            <StatCard icon={<UsersIcon className="w-6 h-6 text-slate-700"/>} bgColor="bg-slate-100" title="Total Empleados" value={processedData.globalStats.totalEmployees} />
                            <StatCard icon={<ClockIcon className="w-6 h-6 text-amber-700"/>} bgColor="bg-amber-100" title="Tareas Activas" value={processedData.globalStats.totalActiveTasks} />
                            <StatCard icon={<CheckSquareIcon className="w-6 h-6 text-emerald-700"/>} bgColor="bg-emerald-100" title="Completadas Hoy" value={processedData.globalStats.totalCompletedToday} />
                            <StatCard icon={<TrendingUpIcon className="w-6 h-6 text-rose-700"/>} bgColor="bg-rose-100" title="Eficiencia Promedio" value={`${processedData.globalStats.avgEfficiency.toFixed(0)}%`} />
                        </>
                    )}
                 </div>
            </div>

            {error && <Card className="p-4 bg-danger-light border border-danger-dark/20 text-danger-dark"><p className="font-semibold">Error al cargar datos</p><p className="text-sm">{error}</p></Card>}

             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                 {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => <DepartmentCardSkeleton key={i} />)
                 ) : processedData.departmentDetails.length > 0 ? (
                    processedData.departmentDetails.map(dept => (
                        <DepartmentCard key={dept.id} department={dept} />
                    ))
                 ) : (
                    <Card className="md:col-span-2 xl:col-span-3 text-center py-12 text-gray-500">
                        <p className="font-semibold">No se encontraron departamentos</p>
                        <p className="text-sm mt-1">Asegúrate de que las hojas "Área", "Personal" y "Tareas" tengan datos.</p>
                    </Card>
                 )}
            </div>
        </div>
    );
};

export default DepartmentsPage;
