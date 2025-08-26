import { useState, useEffect, useCallback } from 'react';
import { getSheetData } from '../services/googleSheetsService';

const DEFAULT_SPREADSHEET_ID = '1B7uFmRNlB1kwQ55e-Io3XySAdwhtze1ptqzVQvzN8Zs';

interface UseSheetDataOptions {
    pollingInterval?: number; // in milliseconds
    spreadsheetId?: string;
}

export const useSheetData = <T,>(sheetName: string, options: UseSheetDataOptions = {}) => {
    const [data, setData] = useState<T[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { pollingInterval, spreadsheetId = DEFAULT_SPREADSHEET_ID } = options;

    const fetchData = useCallback(async () => {
        if (!isLoading) {
            setIsRefreshing(true);
        }
        setError(null);
        try {
            const result = await getSheetData<T>(spreadsheetId, sheetName);
            setData(result);
        } catch (err) {
            setError(`No se pudieron cargar los datos de "${sheetName}". Revisa la conexión y la configuración.`);
            console.error(err);
        } finally {
            if (isLoading) {
                setIsLoading(false);
            }
            setIsRefreshing(false);
        }
    }, [sheetName, isLoading, spreadsheetId]);

    useEffect(() => {
        fetchData(); // Initial fetch

        if (pollingInterval) {
            const intervalId = setInterval(fetchData, pollingInterval);
            return () => clearInterval(intervalId);
        }
    }, [fetchData, pollingInterval]);

    return { data, isLoading, isRefreshing, error, refetch: fetchData };
};