import React, { useState, useMemo } from 'react';
import { useSheetData } from '../hooks/useSheetData';
import { CleaningTask, TaskStatus, TaskPriority, Employee } from '../types';
import Card from '../components/ui/Card';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/Modal';
import CleaningTaskForm from '../components/CleaningTaskForm';
import { addTaskToSheet } from '../services/googleSheetsService';
import { PencilIcon, TrashIcon } from '../constants';
import {
    PlusIcon,
    ClipboardListIcon,
    ClockIcon,
    InfoCircleIcon,
    CheckSquareIcon,
    SearchIcon,
    ExclamationTriangleIcon,
    UsersIcon,
    CalendarDaysIcon
} from '../components/Icons';
import { cn } from '../utils/cn';

// --- Sub-Components for Readability ---

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; bgColor: string; }> = ({ icon, title, value, bgColor }) => (
    <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
        <div className={cn("p-3 rounded-lg", bgColor)}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-600 font-medium">{title}</p>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);


const TaskCard: React.FC<{ task: CleaningTask, employeeName?: string, isOverdue: boolean }> = ({ task, employeeName, isOverdue }) => {
    const priority = (task.prioridad || '').trim() as TaskPriority;
    const status = (task.estado || '').trim() as TaskStatus;

    const priorityClasses: Record<TaskPriority, string> = {
        [TaskPriority.Alta]: 'bg-red-100 text-red-700',
        [TaskPriority.Media]: 'bg-yellow-100 text-yellow-700',
        [TaskPriority.Baja]: 'bg-slate-100 text-slate-600',
    };
     const statusClasses: Record<TaskStatus, string> = {
        [TaskStatus.Pendiente]: 'bg-yellow-100 text-yellow-700',
        [TaskStatus.EnProgreso]: 'bg-blue-100 text-blue-700',
        [TaskStatus.Completado]: 'bg-green-100 text-green-700',
        [TaskStatus.Bloqueado]: 'bg-red-200 text-red-800',
    };

    const TaskIcon = () => {
        if (priority === TaskPriority.Alta) return <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />;
        return <ClockIcon className="w-6 h-6 text-slate-400" />;
    };

    return (
        <Card className={cn("p-5 transition-all hover:shadow-lg hover:-translate-y-1", isOverdue && 'bg-red-50 border-red-200')}>
            <div className="flex items-start gap-4">
                <div className="mt-1 flex-shrink-0"><TaskIcon/></div>
                <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-base leading-tight">{task.descripcionTarea}</h3>
                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 flex-wrap">
                        <div className="flex items-center gap-1.5" title={employeeName || 'ID: ' + task.responsableId}>
                            <UsersIcon className="w-4 h-4"/>
                            <span>{employeeName || task.responsableId}</span>
                        </div>
                         <div className="flex items-center gap-1.5">
                            <ClockIcon className="w-4 h-4"/>
                            <span>Creada: {task.fechaCreacion}</span>
                         </div>
                         <div className={cn("flex items-center gap-1.5 font-semibold", isOverdue ? 'text-red-600' : '')}>
                            <CalendarDaysIcon className="w-4 h-4"/>
                            <span>Vence: {task.fechaVencimiento} {isOverdue && '(Vencida)'}</span>
                         </div>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                     <div className="flex items-center gap-2">
                        <span className={cn('px-2.5 py-0.5 text-xs font-semibold rounded-full', priorityClasses[priority] || 'bg-slate-100')}>
                           {priority}
                        </span>
                        <div className={cn('px-2.5 py-0.5 text-xs font-semibold rounded-full flex items-center gap-1.5', statusClasses[status] || 'bg-slate-100')}>
                            {status}
                            <svg className="w-2.5 h-2.5 opacity-60" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                     </div>
                     <div className="flex items-center gap-1 mt-auto">
                        <Button variant="ghost" size="sm" onClick={() => {}} title="Editar Tarea (próximamente)">
                            <PencilIcon className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => {}} className="text-rose-500 hover:text-rose-700 hover:bg-rose-100" title="Eliminar Tarea (próximamente)">
                            <TrashIcon className="w-4 h-4" />
                        </Button>
                     </div>
                </div>
            </div>
        </Card>
    );
};

const TaskCardSkeleton = () => (
    <Card className="p-5 animate-pulse">
        <div className="flex items-start gap-4">
            <div className="w-6 h-6 bg-slate-200 rounded-md"></div>
            <div className="flex-1 space-y-2">
                <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                <div className="flex gap-4">
                    <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                </div>
            </div>
            <div className="flex flex-col items-end gap-2">
                <div className="flex gap-2">
                    <div className="h-5 w-16 bg-slate-200 rounded-full"></div>
                    <div className="h-5 w-20 bg-slate-200 rounded-full"></div>
                </div>
            </div>
        </div>
    </Card>
);


// Helper to format YYYY-MM-DD to DD/MM/YYYY
const formatDateToSheet = (dateString: string | undefined): string => {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
};


const CleaningPage: React.FC = () => {
    const { data: tasks, isLoading, error, refetch } = useSheetData<CleaningTask>('Tareas', { pollingInterval: 30000 });
    const { data: employees, isLoading: isLoadingEmployees } = useSheetData<Employee>('Personal');

    const [statusFilter, setStatusFilter] = useState<TaskStatus | 'All'>('All');
    const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'All'>('All');
    const [employeeFilter, setEmployeeFilter] = useState<string>('All');
    const [searchTerm, setSearchTerm] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

     const employeeMap = useMemo(() => {
        if (isLoadingEmployees || !employees) return new Map<string, string>();
        return new Map(employees.map(emp => [emp.idEmpleado, emp.nombreCompleto]));
    }, [employees, isLoadingEmployees]);

    const stats = useMemo(() => {
        return tasks.reduce((acc, task) => {
            const status = (task.estado || '').trim();
            const priority = (task.prioridad || '').trim();
            if (status === TaskStatus.Pendiente) acc.pending++;
            if (status === TaskStatus.EnProgreso) acc.inProgress++;
            if (status === TaskStatus.Completado) acc.completed++;
            if (priority === TaskPriority.Alta) acc.highPriority++;
            return acc;
        }, { pending: 0, inProgress: 0, completed: 0, highPriority: 0 });
    }, [tasks]);


    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const statusMatch = statusFilter === 'All' || (task.estado || '').trim() === statusFilter;
            const priorityMatch = priorityFilter === 'All' || (task.prioridad || '').trim() === priorityFilter;
            const employeeMatch = employeeFilter === 'All' || task.responsableId === employeeFilter;
            const searchMatch = searchTerm === '' ||
                                task.descripcionTarea.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                task.idTarea.toLowerCase().includes(searchTerm.toLowerCase());
            return statusMatch && priorityMatch && employeeMatch && searchMatch;
        });
    }, [tasks, statusFilter, priorityFilter, employeeFilter, searchTerm]);

    const handleOpenModal = () => {
        setSaveError(null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleSaveTask = async (newTaskData: Partial<CleaningTask>) => {
        setIsSaving(true);
        setSaveError(null);

        const today = new Date();
        const formattedCreationDate = [
            today.getDate().toString().padStart(2, '0'),
            (today.getMonth() + 1).toString().padStart(2, '0'),
            today.getFullYear()
        ].join('/');

        const taskToSave = {
            idTarea: `T-${Date.now().toString().slice(-6)}`,
            descripcionTarea: newTaskData.descripcionTarea,
            responsableId: newTaskData.responsableId,
            fechaCreacion: formattedCreationDate,
            fechaVencimiento: formatDateToSheet(newTaskData.fechaVencimiento),
            estado: TaskStatus.Pendiente,
            prioridad: newTaskData.prioridad,
            guiaPasoAPaso: newTaskData.guiaPasoAPaso || '',
            horaInicio: newTaskData.horaInicio,
        };

        try {
            await addTaskToSheet(taskToSave);
            handleCloseModal();
            await refetch();
        } catch (err) {
            setSaveError(err instanceof Error ? err.message : 'Ocurrió un error desconocido.');
        } finally {
            setIsSaving(false);
        }
    };

    const isTaskOverdue = (dateStr: string): boolean => {
        if (!dateStr || !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) return false;
        const [day, month, year] = dateStr.split('/').map(Number);
        const dueDate = new Date(year, month - 1, day, 23, 59, 59); // End of day
        const today = new Date();
        return dueDate < today;
    };

    return (
        <div className="p-6 lg:p-8 space-y-6">
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6 rounded-2xl shadow-lg shadow-indigo-500/30">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-lg"><ClipboardListIcon className="w-8 h-8"/></div>
                    <div>
                        <h2 className="text-2xl font-bold">Administración de Tareas</h2>
                        <p className="text-sm text-indigo-100">Asignación y seguimiento de tareas</p>
                    </div>
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={<ClockIcon className="w-6 h-6 text-yellow-700"/>} bgColor="bg-yellow-100" title="Pendientes" value={isLoading ? '...' : stats.pending} />
                    <StatCard icon={<InfoCircleIcon className="w-6 h-6 text-sky-700"/>} bgColor="bg-sky-100" title="En Proceso" value={isLoading ? '...' : stats.inProgress} />
                    <StatCard icon={<CheckSquareIcon className="w-6 h-6 text-emerald-700"/>} bgColor="bg-emerald-100" title="Completadas" value={isLoading ? '...' : stats.completed} />
                    <StatCard icon={<ExclamationTriangleIcon className="w-6 h-6 text-rose-700"/>} bgColor="bg-rose-100" title="Alta Prioridad" value={isLoading ? '...' : stats.highPriority} />
                 </div>
            </div>

            <Card className="p-4">
                 <div className="flex flex-wrap items-center gap-4">
                     <div className="relative flex-grow sm:flex-grow-0 sm:w-60 md:w-72">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon className="w-5 h-5 text-slate-400" />
                        </div>
                        <Input
                            type="text"
                            placeholder="Buscar tareas..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                            aria-label="Buscar tareas"
                        />
                    </div>
                    <div className="flex-grow">
                        <Select
                            id="statusFilter"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'All')}
                            aria-label="Filtrar por estado"
                        >
                            <option value="All">Todos los Estados</option>
                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </Select>
                    </div>
                     <div className="flex-grow">
                         <Select
                            id="priorityFilter"
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'All')}
                            aria-label="Filtrar por prioridad"
                        >
                            <option value="All">Todas las Prioridades</option>
                            {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
                        </Select>
                    </div>
                    <div className="flex-grow">
                        <Select
                            id="employeeFilter"
                            value={employeeFilter}
                            onChange={(e) => setEmployeeFilter(e.target.value)}
                            disabled={isLoadingEmployees}
                            aria-label="Filtrar por empleado"
                        >
                            <option value="All">Todos los empleados</option>
                            {employees.map(e => <option key={e.idEmpleado} value={e.idEmpleado}>{e.nombreCompleto}</option>)}
                        </Select>
                    </div>
                    <div className="flex-shrink-0">
                        <Button onClick={handleOpenModal} className="w-full sm:w-auto">
                            <PlusIcon className="w-4 h-4 mr-2" />
                            Nueva Tarea
                        </Button>
                    </div>
                 </div>
            </Card>

             {error && <Card className="p-4 bg-danger-light border border-danger-dark/20 text-danger-dark"><p className="font-semibold">Error al cargar datos</p><p className="text-sm">{error}</p></Card>}

            <div className="space-y-4">
                {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <TaskCardSkeleton key={i} />)
                ) : filteredTasks.length > 0 ? (
                    filteredTasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            employeeName={employeeMap.get(task.responsableId)}
                            isOverdue={isTaskOverdue(task.fechaVencimiento)}
                        />
                    ))
                ) : (
                    <Card className="text-center py-12 text-gray-500">
                        <p className="font-semibold">No se encontraron tareas</p>
                        <p className="text-sm mt-1">{tasks.length > 0 ? "Prueba a cambiar los filtros." : "No hay tareas registradas en la hoja de cálculo."}</p>
                    </Card>
                )}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title="Añadir Nueva Tarea">
                {saveError && (
                    <div className="bg-danger-light text-danger-dark p-3 rounded-lg mb-4 text-sm" role="alert">
                        <p className="font-semibold">Error al guardar la tarea</p>
                        <p className="whitespace-pre-wrap">{saveError}</p>
                    </div>
                )}
                <CleaningTaskForm
                    onSave={handleSaveTask}
                    onCancel={handleCloseModal}
                    isSaving={isSaving}
                />
            </Modal>
        </div>
    );
};

export default CleaningPage;