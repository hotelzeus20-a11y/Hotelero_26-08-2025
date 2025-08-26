import React, { useMemo, useState } from 'react';
import { useSheetData } from '../hooks/useSheetData';
import { Employee, Department, CleaningTask, TaskStatus, EmployeeStatus } from '../types';
import Card from '../components/ui/Card';
import {
    UsersIcon,
    CheckSquareIcon,
    ClockIcon,
    SearchIcon,
    PlusIcon
} from '../components/Icons';
import { PencilIcon, TrashIcon } from '../constants';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import { cn } from '../utils/cn';

// --- Helper Functions ---
const getInitials = (name: string = '') => {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
};

const hashCode = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
};

const INITIAL_COLORS = [
    'bg-blue-200 text-blue-800', 'bg-emerald-200 text-emerald-800', 'bg-amber-200 text-amber-800',
    'bg-rose-200 text-rose-800', 'bg-violet-200 text-violet-800', 'bg-sky-200 text-sky-800',
    'bg-fuchsia-200 text-fuchsia-800', 'bg-lime-200 text-lime-800'
];

const getAvatarColor = (name: string = '') => {
  const hash = hashCode(name);
  const index = Math.abs(hash % INITIAL_COLORS.length);
  return INITIAL_COLORS[index];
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

const EmployeeCard: React.FC<{ employee: Employee; departmentName: string; taskCount: number; completedCount: number; }> = ({ employee, departmentName, taskCount, completedCount }) => {
    const status = (employee.estado || '').trim() as EmployeeStatus;
    const statusClasses: Record<EmployeeStatus, string> = {
        [EmployeeStatus.Disponible]: 'bg-green-100 text-green-700',
        [EmployeeStatus.Ocupado]: 'bg-amber-100 text-amber-700',
        [EmployeeStatus.Ausente]: 'bg-slate-200 text-slate-600',
    };

    return (
        <Card className="p-5 flex flex-col justify-between">
            <div>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                         <div className={cn('w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg', getAvatarColor(employee.nombreCompleto))}>
                             {getInitials(employee.nombreCompleto)}
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-base leading-tight">{employee.nombreCompleto}</h3>
                            <p className="text-xs text-slate-500">{employee.cargo} - {departmentName}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => {}} title="Editar Empleado">
                            <PencilIcon className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => {}} className="text-rose-500 hover:text-rose-700 hover:bg-rose-100" title="Eliminar Empleado">
                            <TrashIcon className="w-4 h-4" />
                        </Button>
                     </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                     <span className={cn('px-2.5 py-0.5 font-semibold rounded-full', statusClasses[status] || 'bg-slate-100')}>
                           {status}
                     </span>
                     <div className="text-right">
                        <p>Tareas: <span className="font-semibold text-slate-700">{taskCount}</span></p>
                        <p>Completadas: <span className="font-semibold text-slate-700">{completedCount}</span></p>
                    </div>
                </div>
            </div>
        </Card>
    );
};

const DepartmentSummary: React.FC<{ departments: Department[], employeeCounts: Record<string, { active: number, total: number }> }> = ({ departments, employeeCounts }) => (
    <Card className="p-6">
        <h3 className="font-bold text-slate-800 mb-4">Por Departamento</h3>
        <div className="space-y-4">
            {departments.map(dept => {
                const counts = employeeCounts[dept.idArea] || { active: 0, total: 0 };
                const percentage = counts.total > 0 ? (counts.active / counts.total) * 100 : 0;
                return (
                    <div key={dept.idArea}>
                        <div className="flex justify-between items-center text-sm">
                            <p className="font-medium text-slate-700">{dept.nombreArea}</p>
                            <p className="text-xs text-slate-500">{counts.active} de {counts.total} activos</p>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1.5">
                            <div className="bg-primary rounded-full h-1.5" style={{width: `${percentage}%`}}></div>
                        </div>
                    </div>
                );
            })}
        </div>
    </Card>
);


const EmployeeCardSkeleton: React.FC = () => (
    <Card className="p-5 animate-pulse">
        <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
                <div className="space-y-2">
                    <div className="h-5 bg-slate-200 rounded w-32"></div>
                    <div className="h-3 bg-slate-200 rounded w-40"></div>
                </div>
            </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
            <div className="h-5 w-20 bg-slate-200 rounded-full"></div>
            <div className="space-y-1.5 text-right">
                <div className="h-3 bg-slate-200 rounded w-16 ml-auto"></div>
                <div className="h-3 bg-slate-200 rounded w-20 ml-auto"></div>
            </div>
        </div>
    </Card>
);

// --- Main Page Component ---
const EmployeesPage: React.FC = () => {
    const { data: employees, isLoading: isLoadingEmployees, error: employeesError } = useSheetData<Employee>('Personal');
    const { data: departments, isLoading: isLoadingDepts, error: deptsError } = useSheetData<Department>('Área');
    const { data: tasks, isLoading: isLoadingTasks, error: tasksError } = useSheetData<CleaningTask>('Tareas');

    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState<EmployeeStatus | 'All'>('All');

    const departmentMap = useMemo(() => {
        if (isLoadingDepts || !departments) return new Map<string, string>();
        return new Map(departments.map(dept => [dept.idArea, dept.nombreArea]));
    }, [departments, isLoadingDepts]);

    const employeeTaskCounts = useMemo(() => {
        const counts: Record<string, { total: number, completed: number }> = {};
        if (isLoadingTasks || !tasks) return counts;

        for (const task of tasks) {
            const id = task.responsableId;
            if (!counts[id]) counts[id] = { total: 0, completed: 0 };
            counts[id].total++;
            if (task.estado === TaskStatus.Completado) {
                counts[id].completed++;
            }
        }
        return counts;
    }, [tasks, isLoadingTasks]);

    const departmentEmployeeCounts = useMemo(() => {
        const counts: Record<string, { active: number, total: number }> = {};
         if (isLoadingEmployees || !employees) return counts;

        for (const employee of employees) {
            const id = employee.idArea;
            if (!counts[id]) counts[id] = { active: 0, total: 0 };
            counts[id].total++;
            if (employee.estado === EmployeeStatus.Disponible) {
                counts[id].active++;
            }
        }
        return counts;
    }, [employees, isLoadingEmployees]);

    const globalStats = useMemo(() => {
        if (isLoadingEmployees || isLoadingTasks) return { total: '...', active: '...', assigned: '...', completed: '...' };
        const assigned = tasks.filter(t => t.estado !== TaskStatus.Completado).length;
        const completed = tasks.length - assigned;
        const active = employees.filter(e => e.estado === EmployeeStatus.Disponible).length;
        return { total: employees.length, active, assigned, completed };
    }, [employees, tasks, isLoadingEmployees, isLoadingTasks]);


    const filteredEmployees = useMemo(() => {
        return employees.filter(emp => {
            const statusMatch = statusFilter === 'All' || (emp.estado || '').trim() === statusFilter;
            const departmentMatch = departmentFilter === 'All' || emp.idArea === departmentFilter;
            const searchMatch = searchTerm === '' || emp.nombreCompleto.toLowerCase().includes(searchTerm.toLowerCase());
            return statusMatch && departmentMatch && searchMatch;
        });
    }, [employees, statusFilter, departmentFilter, searchTerm]);

    const isLoading = isLoadingEmployees || isLoadingDepts || isLoadingTasks;
    const error = employeesError || deptsError || tasksError;

    return (
        <div className="p-6 lg:p-8 space-y-6">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-500 text-white p-6 rounded-2xl shadow-lg shadow-blue-500/30">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-lg"><UsersIcon className="w-8 h-8"/></div>
                    <div>
                        <h2 className="text-2xl font-bold">Gestión de Empleados</h2>
                        <p className="text-sm text-blue-100">Control de personal y asignación de tareas</p>
                    </div>
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={<UsersIcon className="w-6 h-6 text-slate-700"/>} bgColor="bg-slate-100" title="Total Empleados" value={globalStats.total} />
                    <StatCard icon={<CheckSquareIcon className="w-6 h-6 text-emerald-700"/>} bgColor="bg-emerald-100" title="Activos" value={globalStats.active} />
                    <StatCard icon={<ClockIcon className="w-6 h-6 text-amber-700"/>} bgColor="bg-amber-100" title="Tareas Asignadas" value={globalStats.assigned} />
                    <StatCard icon={<CheckSquareIcon className="w-6 h-6 text-sky-700"/>} bgColor="bg-sky-100" title="Completadas" value={globalStats.completed} />
                 </div>
            </div>

             <Card className="p-4">
                 <div className="flex flex-wrap items-center gap-4">
                     <div className="relative flex-grow sm:flex-grow-0 sm:w-60">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon className="w-5 h-5 text-slate-400" />
                        </div>
                        <Input type="text" placeholder="Buscar empleados..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                    </div>
                    <div className="flex-grow"><Select id="deptFilter" value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)} disabled={isLoadingDepts}><option value="All">Todos los departamentos</option>{departments.map(d => <option key={d.idArea} value={d.idArea}>{d.nombreArea}</option>)}</Select></div>
                    <div className="flex-grow"><Select id="statusFilter" value={statusFilter} onChange={e => setStatusFilter(e.target.value as EmployeeStatus | 'All')}><option value="All">Todos los estados</option>{Object.values(EmployeeStatus).map(s => <option key={s} value={s}>{s}</option>)}</Select></div>
                    <div className="flex-shrink-0"><Button onClick={() => {}} className="w-full sm:w-auto"><PlusIcon className="w-4 h-4 mr-2" />Nuevo Empleado</Button></div>
                 </div>
            </Card>

            {error && <Card className="p-4 bg-danger-light border border-danger-dark/20 text-danger-dark"><p className="font-semibold">Error al cargar datos</p><p className="text-sm">{error}</p></Card>}

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold text-slate-800">Personal Activo</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {isLoading ? (
                            Array.from({ length: 6 }).map((_, i) => <EmployeeCardSkeleton key={i} />)
                        ) : filteredEmployees.length > 0 ? (
                            filteredEmployees.map(employee => {
                                const counts = employeeTaskCounts[employee.idEmpleado] || { total: 0, completed: 0 };
                                return (
                                    <EmployeeCard
                                        key={employee.id}
                                        employee={employee}
                                        departmentName={departmentMap.get(employee.idArea) || 'N/A'}
                                        taskCount={counts.total}
                                        completedCount={counts.completed}
                                    />
                                );
                            })
                        ) : (
                             <Card className="md:col-span-2 text-center py-12 text-gray-500">
                                <p className="font-semibold">No se encontraron empleados</p>
                                <p className="text-sm mt-1">{employees.length > 0 ? "Prueba a cambiar los filtros." : "No hay personal registrado."}</p>
                            </Card>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <DepartmentSummary departments={departments} employeeCounts={departmentEmployeeCounts} />
                    <Card className="p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Acciones Rápidas</h3>
                        <Button className="w-full">Asignar Tarea</Button>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default EmployeesPage;