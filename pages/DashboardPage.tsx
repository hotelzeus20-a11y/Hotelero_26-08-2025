import React from 'react';
import { useGoogleSheetsData, TableData } from '../hooks/useGoogleSheetsData';
import Card, { CardContent, CardHeader } from '../components/ui/Card';
import { cn } from '../utils/cn';
import PieChart from '../components/ui/PieChart';
import DashboardCard from '../components/DashboardCard';
import {
    ArrowPathIcon,
    ShoppingBagIcon,
    TruckIcon,
    ArrowsUpDownIcon
} from '../components/Icons';

// --- Sub-Components for Readability ---

const SectionHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
    <div className="mb-6">
        <h2 className="text-xl font-bold text-text-primary">{title}</h2>
        <p className="text-text-secondary mt-1">{subtitle}</p>
    </div>
);

const TableCard: React.FC<{ title: string, data: TableData[], icon: React.ReactNode }> = ({ title, data, icon }) => (
    <Card>
        <CardHeader className="flex items-center gap-3">
            {icon}
            <h3 className="text-base font-semibold text-text-primary">{title}</h3>
        </CardHeader>
        <CardContent className="pt-3">
            <div className="space-y-3">
                {data.map((item, index) => (
                    <div key={index} className="flex justify-between items-center text-sm gap-4">
                        <span className="text-text-secondary truncate">{item.name}</span>
                        <span className={cn(
                            "font-semibold text-text-primary whitespace-nowrap",
                            typeof item.value === 'string' && item.value.startsWith('(') && 'text-danger-dark',
                        )}>
                           {item.value}
                        </span>
                    </div>
                ))}
            </div>
        </CardContent>
    </Card>
);

const DashboardSkeleton: React.FC = () => (
    <div className="animate-pulse space-y-8">
        <div className="flex justify-between items-center">
            <div className="space-y-2">
                <div className="h-8 bg-ui-border rounded w-64"></div>
                <div className="h-4 bg-ui-border rounded w-80"></div>
            </div>
            <div className="h-10 bg-ui-border rounded-lg w-32"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-[104px] bg-ui-border rounded-xl"></div>)}
        </div>
        <div className="space-y-2">
            <div className="h-6 bg-ui-border rounded w-72"></div>
            <div className="h-4 bg-ui-border rounded w-96"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[104px] bg-ui-border rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-ui-border rounded-xl"></div>
            <div className="h-64 bg-ui-border rounded-xl"></div>
        </div>
    </div>
);


import { generateHotelContent } from '../services/geminiService';
import { SparklesIcon } from '../components/Icons';
import Button from '../components/ui/Button';

// In a real app, this would be determined by a feature flag or env variable
const isAiEnabled = !!process.env.API_KEY;

const DashboardPage: React.FC = () => {
    const { data, isInitialLoading, error, refetch, isRefreshing } = useGoogleSheetsData();
    const [isGeneratingSummary, setIsGeneratingSummary] = React.useState(false);
    const [summary, setSummary] = React.useState<string | null>(null);
    const [summaryError, setSummaryError] = React.useState<string | null>(null);

    const handleGenerateSummary = async () => {
        if (!data) return;

        setIsGeneratingSummary(true);
        setSummary(null);
        setSummaryError(null);
        try {
            // Simplified data for a cleaner prompt, focusing on key metrics
            const promptData = {
                stats: data.primaryStats.map(s => ({ title: s.title, value: s.value })),
                financials: data.financials.map(f => ({ title: f.title, value: f.value })),
            };
            const prompt = `Eres un analista de datos de un hotel. A continuación se presentan los datos clave del dashboard de hoy: ${JSON.stringify(promptData)}.
            Genera un resumen ejecutivo conciso (máximo 3 frases) en español para el gerente del hotel.
            Destaca la métrica más importante y una tendencia clave.`;

            const result = await generateHotelContent(prompt);
            setSummary(result);
        } catch (err) {
            setSummaryError(err instanceof Error ? err.message : "No se pudo generar el resumen.");
        } finally {
            setIsGeneratingSummary(false);
        }
    };

    const renderContent = () => {
        if (isInitialLoading) {
            return <DashboardSkeleton />;
        }

        if (error) {
            return (
                <Card className="bg-danger-light border-danger text-center py-10">
                    <h2 className="text-xl font-bold text-danger-dark">Error al Cargar Datos</h2>
                    <p className="text-danger-dark/80 mt-2 max-w-xl mx-auto">{error}</p>
                    <button onClick={refetch} className="mt-6 px-5 py-2 bg-danger text-white rounded-lg font-semibold hover:bg-danger-dark transition-colors">
                        Reintentar
                    </button>
                </Card>
            );
        }

        if (!data) return null;

        return (
            <div className="space-y-8">
                {/* AI Summary Section */}
                {summary && (
                    <Card className="bg-brand-primary-light border-brand-primary/20 p-5">
                        <div className="flex gap-4">
                            <SparklesIcon className="w-6 h-6 text-brand-primary flex-shrink-0 mt-1" />
                            <div>
                                <h3 className="font-bold text-brand-dark">Resumen Ejecutivo IA</h3>
                                <p className="text-text-secondary mt-1">{summary}</p>
                            </div>
                        </div>
                    </Card>
                )}
                {summaryError && <p className="text-sm text-danger">{summaryError}</p>}


                {/* Primary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
                   {data.primaryStats.map(stat => <DashboardCard key={stat.title} {...stat} />)}
                </div>

                {/* Financials & Inventory */}
                <div>
                    <SectionHeader title="Finanzas e Inventario" subtitle="Resumen del inicio de semana a la fecha actual." />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {data.financials.map(stat => <DashboardCard key={stat.title} {...stat} />)}
                        {data.inventory.map(stat => <DashboardCard key={stat.title} {...stat} />)}
                    </div>
                </div>

                {/* Inventory Analysis */}
                <div>
                    <SectionHeader title="Análisis de Inventario" subtitle="Distribución y consumo de stock." />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader><h3 className="text-base font-semibold text-text-primary">Distribución de Stock por Categoría</h3></CardHeader>
                            <CardContent><PieChart data={data.inventoryDistribution} /></CardContent>
                        </Card>
                         <Card>
                            <CardHeader><h3 className="text-base font-semibold text-text-primary">Distribución de Consumo por Destino</h3></CardHeader>
                            <CardContent><PieChart data={data.consumptionByDestination} colors={['#ef4444', '#f59e0b', '#10b981', '#6366f1', '#3b82f6']} /></CardContent>
                        </Card>
                    </div>
                </div>

                {/* Key Metrics Tables */}
                 <div>
                    <SectionHeader title="Métricas Clave" subtitle="Principales movimientos y variaciones." />
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                       <TableCard title="Top 5 Consumo" data={data.topConsumption} icon={<ShoppingBagIcon className="w-6 h-6 text-brand-primary"/>} />
                       <TableCard title="Top 5 Proveedores" data={data.topSuppliers} icon={<TruckIcon className="w-6 h-6 text-brand-secondary"/>} />
                       <TableCard title="Top 5 Variación de Costo" data={data.costVariation} icon={<ArrowsUpDownIcon className="w-6 h-6 text-warning-dark"/>} />
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="p-6 md:p-8 bg-ui-background min-h-full text-text-primary">
            <header className="mb-8 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Dashboard Analítico</h1>
                    <p className="text-text-secondary mt-1">Vista integral de las operaciones del hotel.</p>
                </div>
                <div className="flex items-center gap-3">
                     <Button
                        variant="outline"
                        onClick={handleGenerateSummary}
                        disabled={isRefreshing || isGeneratingSummary || !isAiEnabled}
                        title={!isAiEnabled ? "La clave de API de Gemini no está configurada" : "Generar resumen con IA"}
                    >
                        <SparklesIcon className="w-4 h-4 mr-2" />
                        {isGeneratingSummary ? "Generando..." : "Generar Resumen IA"}
                    </Button>
                    <div className="text-right">
                        <p className="text-xs text-text-muted">Última Actualización</p>
                        <p className="font-semibold text-sm text-text-primary">{data?.lastUpdate || "..."}</p>
                    </div>
                    <button
                        onClick={refetch}
                        disabled={isRefreshing}
                        className="p-2.5 bg-ui-surface border border-ui-border rounded-lg text-text-secondary hover:bg-ui-background hover:text-brand-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Refrescar datos"
                    >
                        <ArrowPathIcon className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}/>
                    </button>
                </div>
            </header>
            <main>
                {renderContent()}
            </main>
        </div>
    );
};

export default DashboardPage;