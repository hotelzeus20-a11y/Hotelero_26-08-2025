import React, { useState, useEffect, useCallback } from 'react';
import { useSheetData } from './useSheetData';
import {
    ExclamationTriangleIcon,
    ArrowDownIcon,
    TrendingUpIcon,
    TrendingDownIcon,
    CurrencyDollarIcon,
    BoxIcon,
    UsersIcon,
    CoffeeIcon,
    ChartBarIcon,
    TruckIcon,
    ArrowsUpDownIcon
} from '../components/Icons';

// --- TYPES FOR RAW & PROCESSED DATA ---

interface RawPrimaryDashboardData {
  ocupacionTotal: string;
  desayunosExtras: string;
  desayunosHuespedes: string;
  ventasSemanalesRestaurante: string;
  egresosTotales: string;
  ingresosTotales: string;
}

interface RawSystemaDashboardItem {
  categoria: string;
  metrica: string;
  valor: string;
}

export interface StatCardData {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color?: string;
}

export interface ChartData {
    name: string;
    value: number;
}

export interface TableData {
    name: string;
    value: string | number;
}

export interface ProcessedDashboardData {
    primaryStats: StatCardData[];
    financials: StatCardData[];
    inventory: StatCardData[];
    inventoryDistribution: ChartData[];
    consumptionByDestination: ChartData[];
    topConsumption: TableData[];
    topSuppliers: TableData[];
    costVariation: TableData[];
    lastUpdate: string;
}

// --- HELPER FUNCTIONS ---

const parseNumericValue = (value: string | number | undefined): number => {
    if (typeof value === 'number') return value;
    if (typeof value !== 'string' || value.trim() === '') return 0;
    // Handles formats like "1,234.56" or "$1234.56" by removing commas and symbols
    const cleanedValue = value.replace(/[$\s,]/g, '');
    const parsed = parseFloat(cleanedValue);
    return isNaN(parsed) ? 0 : parsed;
};


const formatCurrency = (value: number) => {
    const numberPart = Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    // Use parentheses for negative values as is common in accounting
    if (value < 0) {
        return `($${numberPart})`;
    }
    return `$${numberPart}`;
};

const formatInteger = (value: number) => {
    return value.toLocaleString('es-ES', { maximumFractionDigits: 0 });
}

// --- CONSTANTS ---
const PRIMARY_DASHBOARD_ID = '1WIfhv-NCZN3MXuwwVxruMHFMZUo2V4lsaCnvNvSgf9U';
const SYSTEMA_SPREADSHEET_ID = '10Lk3Fvks2bAqNqdAR4PcXxnPhIcagUktc3ijqZ0Tx-Q';


// --- THE HOOK ---
export const useGoogleSheetsData = () => {
    const [data, setData] = useState<ProcessedDashboardData | null>(null);
    const [error, setError] = useState<string | null>(null);

    const {
        data: primaryData,
        isLoading: isLoadingPrimary,
        isRefreshing: isRefreshingPrimary,
        refetch: refetchPrimary,
        error: primaryError
    } = useSheetData<RawPrimaryDashboardData>('Dashboard', {
        spreadsheetId: PRIMARY_DASHBOARD_ID,
        pollingInterval: 60000
    });

    const {
        data: systemaData,
        isLoading: isLoadingSystema,
        isRefreshing: isRefreshingSystema,
        refetch: refetchSystema,
        error: systemaError
    } = useSheetData<RawSystemaDashboardItem>('Dashboard', {
        spreadsheetId: SYSTEMA_SPREADSHEET_ID,
        pollingInterval: 60000
    });

    useEffect(() => {
        if (primaryError || systemaError) {
            setError(primaryError || systemaError);
        }
    }, [primaryError, systemaError]);

    useEffect(() => {
        if (isLoadingPrimary || isLoadingSystema || !systemaData || !primaryData) return;

        // --- Process SYSTEMA Data ---
        const rawFinancialsData: { title: string; value: number }[] = [];
        const inventory: StatCardData[] = [];
        const inventoryDistribution: ChartData[] = [];
        const consumptionByDestination: ChartData[] = [];
        const rawTopConsumption: { name: string; value: number }[] = [];
        const rawTopSuppliers: { name: string; value: number }[] = [];
        const rawCostVariation: { name: string; value: number }[] = [];
        let lastUpdate = 'N/A';
        let comprasTotales = 0;
        let consumoTotal = 0;

        systemaData.forEach(item => {
            const { categoria, metrica, valor } = item;
            const numericValue = parseNumericValue(valor);

            switch (categoria) {
                case 'FINANCIERO':
                    if (metrica === 'Compras Totales (Semana en curso)') {
                        comprasTotales = numericValue;
                    } else if (metrica === 'Consumo Total (Semana en curso)') {
                        consumoTotal = numericValue;
                    }
                    // Capture all financial data for potential use in different sections
                    rawFinancialsData.push({ title: metrica, value: numericValue });
                    break;
                case 'GENERAL':
                    if (metrica === 'Última Actualización') {
                        lastUpdate = valor;
                    } else if (metrica.startsWith('Valor')) {
                        inventory.push({ title: metrica, value: formatCurrency(numericValue), icon: React.createElement(BoxIcon, { className: "w-6 h-6 text-slate-600" }), color: 'bg-slate-100' });
                    }
                    break;
                case 'GRAFICO':
                    const [chartType, chartSubType] = metrica.split('|');
                    if (chartType === 'Categoria_Stock') inventoryDistribution.push({ name: chartSubType, value: numericValue });
                    else if (chartType === 'Consumo_Destino') consumptionByDestination.push({ name: chartSubType, value: numericValue });
                    break;
                case 'TABLA':
                     const [tableType, name] = metrica.split('|');
                     if (tableType === 'Top_Consumo') rawTopConsumption.push({ name, value: numericValue });
                     else if (tableType === 'Top_Proveedor') rawTopSuppliers.push({ name, value: numericValue });
                     else if (tableType === 'Variacion_Costo') rawCostVariation.push({ name, value: numericValue });
                    break;
            }
        });

        // Filter for the "Finanzas e Inventario" section to show only relevant cards (not the main stats)
        const financials: StatCardData[] = rawFinancialsData
            .filter(item => item.title !== 'Compras Totales (Semana en curso)' && item.title !== 'Consumo Total (Semana en curso)')
            .map(item => ({
                title: item.title,
                value: formatCurrency(item.value),
                icon: React.createElement(CurrencyDollarIcon, { className: "w-6 h-6 text-info-dark" }),
                color: 'bg-info-light'
        }));

        const topConsumption = rawTopConsumption
            .sort((a, b) => b.value - a.value)
            .map(item => ({ name: item.name, value: formatCurrency(item.value) }));

        const topSuppliers = rawTopSuppliers
            .sort((a, b) => b.value - a.value)
            .map(item => ({ name: item.name, value: formatCurrency(item.value) }));

        const costVariation = rawCostVariation
            .sort((a, b) => b.value - a.value)
            .map(item => ({ name: item.name, value: formatCurrency(item.value) }));


        // --- Process Primary Dashboard Data ---
        const primaryStats: StatCardData[] = [];
        if (primaryData.length > 0) {
            const d = primaryData[0];
            primaryStats.push({ title: 'Ocupación Total', value: formatInteger(parseNumericValue(d.ocupacionTotal)), icon: React.createElement(UsersIcon, { className: "w-6 h-6 text-primary" }), color: 'bg-primary-light' });
            const totalBreakfasts = parseNumericValue(d.desayunosExtras) + parseNumericValue(d.desayunosHuespedes);
            primaryStats.push({ title: 'Desayunos Totales', value: formatInteger(totalBreakfasts), icon: React.createElement(CoffeeIcon, { className: "w-6 h-6 text-amber-700" }), color: 'bg-amber-100' });
            primaryStats.push({ title: 'Ventas Restaurante (Semana)', value: formatCurrency(parseNumericValue(d.ventasSemanalesRestaurante)), icon: React.createElement(ChartBarIcon, { className: "w-6 h-6 text-purple-600" }), color: 'bg-purple-100' });
            primaryStats.push({ title: 'Ingresos Totales', value: formatCurrency(comprasTotales), icon: React.createElement(TrendingUpIcon, { className: "w-6 h-6 text-success-dark" }), color: 'bg-success-light' });
            primaryStats.push({ title: 'Egresos Totales', value: formatCurrency(consumoTotal), icon: React.createElement(TrendingDownIcon, { className: "w-6 h-6 text-danger-dark" }), color: 'bg-danger-light' });
        }

        setData({
            primaryStats,
            financials,
            inventory,
            inventoryDistribution,
            consumptionByDestination,
            topConsumption,
            topSuppliers,
            costVariation,
            lastUpdate,
        });

    }, [isLoadingPrimary, isLoadingSystema, primaryData, systemaData]);

    const isInitialLoading = isLoadingPrimary || isLoadingSystema;
    const isRefreshing = isRefreshingPrimary || isRefreshingSystema;
    const refetch = useCallback(() => {
        refetchPrimary();
        refetchSystema();
    }, [refetchPrimary, refetchSystema]);

    return { data, isInitialLoading, error, refetch, isRefreshing };
};
