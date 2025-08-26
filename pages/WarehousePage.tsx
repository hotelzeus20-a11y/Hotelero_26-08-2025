import React, { useState, useMemo } from 'react';
import { useSheetData } from '../hooks/useSheetData';
import { StockStatus } from '../types';
import Card, { CardHeader, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { cn } from '../utils/cn';
import PieChart from '../components/ui/PieChart';
import HorizontalBarChart from '../components/ui/HorizontalBarChart';
import {
    BoxIcon,
    ExclamationTriangleIcon,
    LightningBoltIcon,
    TrendingUpIcon,
    ArrowPathIcon,
    SearchIcon,
    PlusIcon,
} from '../components/Icons';

// --- Types ---
interface RawSystemaItem {
    nombre: string;
    subcategoria: string;
    costoUnitario: string;
    stockMinimo: string;
    nivelObjetivo: string;
    stockTotal: string;
}

interface ProcessedInventoryItem {
    id: string;
    producto: string;
    departamento: string;
    stockMinimo: number;
    costoUnitario: number;
    nivelObjetivo: number;
    stockTotal: number;
    status: StockStatus; // Kept for top-level stat cards
}


// --- Helper Functions ---
const parseNumericValue = (value: string | number | undefined): number => {
    if (typeof value === 'number') return value;
    if (typeof value !== 'string' || value.trim() === '') return 0;

    // Remove currency symbols, spaces, and thousand separators (dots).
    let cleanedValue = value.replace(/[$\s.]/g, '');

    // Replace comma decimal separator with a period for parseFloat.
    cleanedValue = cleanedValue.replace(',', '.');

    const parsed = parseFloat(cleanedValue);
    return isNaN(parsed) ? 0 : parsed;
};


const getStockInfo = (current: number, min: number): { status: StockStatus; percentage: number } => {
    if (min <= 0) return { status: StockStatus.Bueno, percentage: 100 };
    if (current > min) return { status: StockStatus.Bueno, percentage: 100 };

    const percentage = (current / min) * 100;

    if (percentage < 50) return { status: StockStatus.Critico, percentage };
    if (percentage < 80) return { status: StockStatus.Bajo, percentage };
    return { status: StockStatus.Bueno, percentage };
};

const formatCurrency = (value: number) => {
    return `$${value.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const stockStatusClasses: Record<StockStatus, { text: string; badge: string }> = {
    [StockStatus.Bueno]: {
        text: 'text-success-dark',
        badge: 'bg-success-light text-success-dark',
    },
    [StockStatus.Bajo]: {
        text: 'text-warning-dark',
        badge: 'bg-warning-light text-warning-dark',
    },
    [StockStatus.Critico]: {
        text: 'text-danger-dark',
        badge: 'bg-danger-light text-danger-dark',
    },
};

// --- Sub-Components ---
const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; }> = ({ icon, title, value }) => (
    <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl flex items-center gap-3">
        {icon}
        <div>
            <p className="text-sm font-medium text-white/80">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const InventoryRow: React.FC<{ item: ProcessedInventoryItem }> = ({ item }) => {
    const statusInfo = stockStatusClasses[item.status];

    return (
    <div className="grid grid-cols-12 gap-4 items-center px-5 py-4 border-t border-slate-200/80 hover:bg-slate-50 text-sm">
        <div className="col-span-12 md:col-span-4 flex items-center gap-3">
            <div className="bg-slate-100 p-2 rounded-lg"><BoxIcon className="w-5 h-5 text-slate-500"/></div>
            <span className="font-semibold text-slate-800">{item.producto}</span>
        </div>
        <div className="col-span-4 md:col-span-2 text-slate-600 font-mono text-center">{item.stockMinimo}</div>
        <div className="col-span-4 md:col-span-2 text-slate-600 font-mono text-center">{formatCurrency(item.costoUnitario)}</div>
        <div className="col-span-4 md:col-span-2 text-slate-600 font-mono text-center">{item.nivelObjetivo}</div>
        <div className="col-span-12 md:col-span-2 flex flex-col sm:flex-row items-center justify-center gap-2">
            <span className={cn('font-bold font-mono text-lg', statusInfo.text)}>
                {item.stockTotal}
            </span>
            <span className={cn('px-2.5 py-0.5 text-xs font-semibold rounded-full', statusInfo.badge)}>
                {item.status}
            </span>
        </div>
    </div>
    )
};

const LoadingSkeleton = () => (
    <div className="p-6 lg:p-8 space-y-6">
        <div className="h-12 bg-slate-200 rounded-lg animate-pulse w-1/2"></div>
        <div className="h-48 bg-slate-200 rounded-2xl animate-pulse"></div>
        <div className="h-20 bg-slate-200 rounded-2xl animate-pulse"></div>
        <div className="h-64 bg-slate-200 rounded-2xl animate-pulse"></div>
    </div>
);

// --- Main Page Component ---
const INVENTORY_SPREADSHEET_ID = '10Lk3Fvks2bAqNqdAR4PcXxnPhIcagUktc3ijqZ0Tx-Q';

const WarehousePage: React.FC = () => {
    const { data: rawData, isLoading, isRefreshing, error, refetch } = useSheetData<RawSystemaItem>(
        'SYSTEMA',
        {
            pollingInterval: 60000,
            spreadsheetId: INVENTORY_SPREADSHEET_ID
        }
    );
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All');

    const processedData = useMemo(() => {
        if (!rawData) return { items: [], departments: [] };

        const departments = new Set<string>();
        const items: ProcessedInventoryItem[] = rawData.map((row, index) => {
            if (row.subcategoria) departments.add(row.subcategoria);

            const stockTotal = parseNumericValue(row.stockTotal);
            const stockMinimo = parseNumericValue(row.stockMinimo);
            const costoUnitario = parseNumericValue(row.costoUnitario);
            const nivelObjetivo = parseNumericValue(row.nivelObjetivo);
            const stockInfo = getStockInfo(stockTotal, stockMinimo);

            return {
                id: `${row.nombre}-${index}`,
                producto: row.nombre,
                departamento: row.subcategoria,
                stockMinimo,
                costoUnitario,
                nivelObjetivo,
                stockTotal,
                status: stockInfo.status,
            };
        }).filter(item => item.producto);

        return { items, departments: Array.from(departments).sort() };
    }, [rawData]);

    const stats = useMemo(() => {
        const items = processedData.items;
        return {
            totalItems: items.length,
            criticalStock: items.filter(i => i.status === StockStatus.Critico).length,
            lowStock: items.filter(i => i.status === StockStatus.Bajo).length,
            totalUnits: items.reduce((sum, i) => sum + i.stockTotal, 0),
        }
    }, [processedData.items]);

    const analyticsData = useMemo(() => {
        if (!processedData || processedData.items.length === 0) {
            return {
                stockStatusDistribution: [],
                inventoryValueByDept: []
            };
        }

        // 1. Stock Status Distribution for Pie Chart
        const statusCounts = processedData.items.reduce((acc, item) => {
            acc[item.status] = (acc[item.status] || 0) + 1;
            return acc;
        }, {} as Record<StockStatus, number>);

        const statusOrder = [StockStatus.Bueno, StockStatus.Bajo, StockStatus.Critico];
        const stockStatusDistribution = Object.entries(statusCounts)
            .map(([name, value]) => ({
                name: name as StockStatus,
                value
            }))
            .sort((a, b) => statusOrder.indexOf(a.name) - statusOrder.indexOf(b.name));

        // 2. Inventory Value by Department for Bar Chart
        const valueByDept = processedData.items.reduce((acc, item) => {
            const value = item.stockTotal * item.costoUnitario;
            if(item.departamento) {
                acc[item.departamento] = (acc[item.departamento] || 0) + value;
            }
            return acc;
        }, {} as Record<string, number>);

        const inventoryValueByDept = Object.entries(valueByDept)
            .map(([name, value]) => ({ name, value }))
            .filter(item => item.value > 0) // Only show departments with value
            .sort((a, b) => b.value - a.value)
            .slice(0, 5); // Show top 5 for clarity

        return { stockStatusDistribution, inventoryValueByDept };

    }, [processedData]);


    const filteredItems = useMemo(() => {
        return processedData.items.filter(item => {
            const departmentMatch = departmentFilter === 'All' || item.departamento === departmentFilter;
            const searchMatch = searchTerm === '' || item.producto.toLowerCase().includes(searchTerm.toLowerCase());
            return departmentMatch && searchMatch;
        });
    }, [processedData.items, searchTerm, departmentFilter]);

    if (isLoading) {
        return <LoadingSkeleton />
    }

    return (
        <div className="p-6 lg:p-8 bg-slate-50 min-h-full">
            <h1 className="text-3xl font-extrabold text-brand-dark">Control de Inventario</h1>
            <p className="text-base text-gray-600 mt-1 mb-6">Gestión de suministros y stock</p>

            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-2xl shadow-lg shadow-red-500/20">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <BoxIcon className="w-7 h-7"/>
                        <div>
                            <h2 className="text-xl font-bold">Control de Inventario</h2>
                            <p className="text-sm text-red-100">Gestión de suministros y stock</p>
                        </div>
                    </div>
                    <button onClick={refetch} disabled={isRefreshing} className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors disabled:opacity-50" aria-label="Refresh data">
                        <ArrowPathIcon className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}/>
                    </button>
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={<BoxIcon className="w-7 h-7 text-white"/>} title="Items Totales" value={stats.totalItems}/>
                    <StatCard icon={<ExclamationTriangleIcon className="w-7 h-7 text-white"/>} title="Stock Crítico" value={stats.criticalStock}/>
                    <StatCard icon={<LightningBoltIcon className="w-7 h-7 text-white"/>} title="Stock Bajo" value={stats.lowStock}/>
                    <StatCard icon={<TrendingUpIcon className="w-7 h-7 text-white"/>} title="Unidades Totales" value={stats.totalUnits.toLocaleString('es-ES')}/>
                </div>
            </div>

            {/* --- Analytics Section --- */}
            <div className="mt-8">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold tracking-tight text-brand-dark">Análisis de Inventario</h2>
                    <p className="text-slate-500 mt-1">Visualización de la distribución y el valor del stock.</p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader><h3 className="text-base font-semibold text-slate-800">Distribución por Estado de Stock</h3></CardHeader>
                        <CardContent>
                            <PieChart
                                data={analyticsData.stockStatusDistribution}
                                colors={['#16a34a', '#f59e0b', '#dc2626']} // green, amber, red
                            />
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader><h3 className="text-base font-semibold text-slate-800">Top 5 - Valor del Inventario por Departamento</h3></CardHeader>
                        <CardContent>
                           <HorizontalBarChart
                                data={analyticsData.inventoryValueByDept}
                                formatter={formatCurrency}
                                color="bg-chart-purple"
                           />
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Card className="p-4 mt-8">
                 <div className="flex flex-wrap items-center gap-4">
                    <div className="relative flex-grow sm:flex-grow-0 sm:w-60 md:w-72">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><SearchIcon className="w-5 h-5 text-slate-400"/></div>
                        <Input type="text" placeholder="Buscar productos..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
                    </div>
                    <div className="flex-grow"><Select value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)}><option value="All">Todos los departamentos</option>{processedData.departments.map(d => <option key={d} value={d}>{d}</option>)}</Select></div>
                    <div className="flex-shrink-0"><Button onClick={() => {}} className="w-full sm:w-auto"><PlusIcon className="w-4 h-4 mr-2"/>Nuevo Item</Button></div>
                 </div>
            </Card>

            {error && <Card className="mt-6 p-4 bg-danger-light text-danger-dark"><p className="font-semibold">Error al cargar datos:</p><p className="text-sm">{error}</p></Card>}

            <Card className="mt-6 p-0">
                <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-slate-50 rounded-t-2xl">
                    <div className="col-span-12 md:col-span-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Producto</div>
                    <div className="col-span-4 md:col-span-2 text-xs font-semibold text-slate-600 uppercase tracking-wider text-center">Stock Mínimo</div>
                    <div className="col-span-4 md:col-span-2 text-xs font-semibold text-slate-600 uppercase tracking-wider text-center">Costo Unitario</div>
                    <div className="col-span-4 md:col-span-2 text-xs font-semibold text-slate-600 uppercase tracking-wider text-center">Nivel Objetivo</div>
                    <div className="col-span-12 md:col-span-2 text-xs font-semibold text-slate-600 uppercase tracking-wider text-center">Stock Total</div>
                </div>
                {filteredItems.length > 0 ? (
                    filteredItems.map(item => <InventoryRow key={item.id} item={item} />)
                ) : (
                    <div className="text-center py-12 text-slate-500">
                        <p className="font-semibold">No se encontraron artículos</p>
                        <p className="text-sm mt-1">{processedData.items.length > 0 ? "Prueba a cambiar los filtros." : "No hay artículos en el inventario."}</p>
                    </div>
                )}
            </Card>
             <p className="text-xs text-slate-400 text-center mt-6">Made in Bolt</p>
        </div>
    );
};

export default WarehousePage;